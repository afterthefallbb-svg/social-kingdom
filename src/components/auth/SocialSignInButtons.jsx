import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SocialProviderIcon from "@/components/auth/SocialProviderIcon";
import { loadSignInOptions } from "@/lib/authMfaFlow";
import startSocialSignIn from "@/lib/startSocialSignIn";

const DEFAULT_PROVIDERS = ["google", "apple", "facebook"];
const NAMES = { google: "Google", apple: "Apple", facebook: "Facebook", microsoft: "Microsoft" };

export default function SocialSignInButtons({ returnTo, providers = DEFAULT_PROVIDERS, disabled = false, onStart }) {
  const [error, setError] = useState("");
  const options = useQuery({ queryKey: ["social-sign-in-options"], queryFn: loadSignInOptions, staleTime: 30000, retry: false });
  const start = (provider) => {
    setError("");
    onStart?.();
    try {
      Promise.resolve(startSocialSignIn(provider, returnTo, options.data))
        .catch((err) => setError(err.message || `Could not start ${NAMES[provider]} sign-in.`));
    } catch (err) {
      setError(err.message || `Could not start ${NAMES[provider]} sign-in.`);
    }
  };
  return (
    <div className="space-y-3 mb-6">
      {providers.map((provider) => (
        <Button key={provider} type="button" variant="outline" className="w-full h-12 text-sm font-medium"
          disabled={disabled || options.isPending || !options.data} onClick={() => start(provider)}>
          <SocialProviderIcon provider={provider} />Continue with {NAMES[provider]}
        </Button>
      ))}
      {options.isPending && <p role="status" className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />Loading sign-in methods...
      </p>}
      {options.isError && <div role="alert" className="text-sm text-destructive">
        Could not load sign-in methods. <button type="button" className="font-medium underline" onClick={() => options.refetch()}>Try again</button>
      </div>}
      {error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}