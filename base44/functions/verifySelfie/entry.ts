import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Inspects a captured selfie and confirms it really shows a live, three-dimensional
// human face before the account can be verified. Rejects floors, objects, scenery,
// photos of photos, drawings and anything without a clear real face.
const PROMPT = `You are a strict identity-verification inspector for a social app.

The attached image is supposed to be a live selfie of the person creating an account, captured with a phone camera.

Decide whether the image clearly shows a real, live, three-dimensional human FACE.

ACCEPT only when all of these are true:
- Exactly one human face is present and clearly visible.
- The face is the main subject and fills most of the frame.
- Eyes, nose and mouth are recognizable, well lit and in focus.

REJECT when any of these is true:
- The image shows a floor, ceiling, wall, sky, landscape, street, or any scene without a face.
- The image shows an object, food, an animal, a hand, a torso, legs, or any body part other than a face.
- The image is a printed photograph, a picture on a screen, a drawing, an illustration, a cartoon, a 3D render, a mask, or a statue.
- No face is discernible, or the face is too small, too dark, too blurry, or covered.

Be strict. If you are not certain a real human face is present, reject it.
Give a short, plain reason (max 12 words) a normal person would understand.`;

const APP_ID = Deno.env.get('BASE44_APP_ID') || '';
// Private uploads live at mp/private/<app id>/<file>. Anything else — including a
// caller-supplied https URL — is refused, so the check only ever sees an image
// this app itself stored.
const PRIVATE_URI = /^mp\/private\/([A-Za-z0-9]+)\/([A-Za-z0-9][A-Za-z0-9._-]*)$/;

function privateFileUri(value) {
  if (typeof value !== 'string') return '';
  const uri = value.trim();
  if (!uri || uri.length > 512) return '';
  const match = PRIVATE_URI.exec(uri);
  if (!match) return '';
  if (APP_ID && match[1] !== APP_ID) return '';
  return uri;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));

    // The client only sends the reference from UploadPrivateFile. The signed URL
    // is minted here, so the model can never be pointed at an outside image.
    const fileUri = privateFileUri(body.file_uri);
    if (!fileUri) {
      return Response.json({ error: 'file_uri must be a selfie uploaded to this app' }, { status: 400 });
    }

    // A selfie already tied to another account cannot verify a second one.
    const owners = await base44.asServiceRole.entities.User.filter({ selfie_uri: fileUri }, '-created_date', 5, 0);
    if ((Array.isArray(owners) ? owners : []).some((u) => u && u.id !== user.id)) {
      return Response.json({ verified: false, error: 'This selfie is already linked to another account' }, { status: 409 });
    }

    const { signed_url: signedUrl } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUri,
      expires_in: 600,
    });
    if (!signedUrl) {
      return Response.json({ error: 'Could not read that selfie' }, { status: 400 });
    }

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: PROMPT,
      file_urls: [signedUrl],
      response_json_schema: {
        type: 'object',
        properties: {
          verified: { type: 'boolean' },
          reason: { type: 'string' }
        },
        required: ['verified', 'reason']
      }
    });

    const verified = result?.verified === true;

    if (verified) {
      // The badge is granted only here, after the check passes: the browser never
      // writes selfie_verified. The stored selfie is the reference for duplicate-
      // account and profile-photo checks.
      await base44.asServiceRole.entities.User.update(user.id, {
        selfie_verified: true,
        selfie_uri: fileUri,
      }).catch(() => {});
    }

    return Response.json({ verified, reason: result?.reason || '' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}