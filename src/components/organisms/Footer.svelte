<script lang="ts">
        import { onMount } from 'svelte';
        import type { User } from '@supabase/supabase-js';
        import Tooltip from '../atoms/Tooltip.svelte';
        import SignatureModal from '../molecules/SignatureModal.svelte';
        import SignatureWall from '../molecules/SignatureWall.svelte';
        import { supabase } from '../../util/supabase';
        import type { FooterSignature, SignaturePayload } from '../../util/types';
        import {
                buildAuthRedirectUrl,
                consumeSignQueryFlag,
                hasSignIntent,
                readAuthCallbackError,
                setSignIntent
        } from '../../util/authHelpers';
        import { FOOTER_ERRORS } from '../../util/constants';
        import {
                insertFooterSignature,
                loadFooterSignatures,
                userHasSignature
        } from '../../util/signatureService';

        let modalOpen = false;
        let saving = false;
        let loading = true;
        let errorMessage = '';
        let signatures: FooterSignature[] = [];
        let currentUser: User | null = null;
        let authInitialized = false;
        let hasSignedWithCurrentUser = false;
        let authWaiting = false;
        let authPromptOpen = false;

        // Visitor counter
        let visitorCount: number | null = null;

        $: wallErrorMessage = modalOpen ? '' : errorMessage;
        $: hideAddSignatureButton = Boolean(currentUser && hasSignedWithCurrentUser);

        onMount(() => {
                let unsubscribeAuth: (() => void) | null = null;

                const setup = async () => {
                        // Resolve the persisted session before any slower page data requests.
                        await refreshSession();
                        authInitialized = true;
                        await syncUserSignatureStatus();
                        await loadSignatures();

                        // Count visitor (skip owner)
                        const isOwner = localStorage.getItem('site-owner') === 'true';
                        
                        if (supabase && !isOwner) {
                                const { data, error: fetchError } = await supabase
                                        .from('visitor_count')
                                        .select('count')
                                        .eq('id', 1)
                                        .single();

                                if (!fetchError && data) {
                                        const newCount = data.count + 1;
                                        await supabase
                                                .from('visitor_count')
                                                .update({ count: newCount })
                                                .eq('id', 1);

                                        visitorCount = newCount;
                                }
                        } else if (supabase && isOwner) {
                                const { data } = await supabase
                                        .from('visitor_count')
                                        .select('count')
                                        .eq('id', 1)
                                        .single();
                                if (data) visitorCount = data.count;
                        }

                        if (!supabase) {
                                return;
                        }

                        if (typeof window !== 'undefined') {
                                const callbackError = readAuthCallbackError();
                                if (callbackError) {
                                        errorMessage = callbackError;
                                }
                                const wantsSigning = consumeSignQueryFlag() || hasSignIntent();
                                if (wantsSigning) {
                                        focusSignatureWall();

                                        authWaiting = true;
                                        const hydrated = await waitForSessionHydration();
                                        if (!currentUser) {
                                                authWaiting = false;
                                                if (!hydrated) {
                                                        setSignIntent(false);
                                                }
                                                if (!errorMessage) {
                                                        errorMessage = FOOTER_ERRORS.AUTH_FINISH_LOGIN;
                                                }
                                        }

                                        if (currentUser && !hasSignedWithCurrentUser) {
                                                authWaiting = false;
                                                setSignIntent(false);
                                                modalOpen = true;
                                        } else if (currentUser && hasSignedWithCurrentUser) {
                                                authWaiting = false;
                                                setSignIntent(false);
                                                errorMessage = FOOTER_ERRORS.ALREADY_SIGNED;
                                        }
                                }
                        }

                        const auth = supabase.auth.onAuthStateChange((_event, sessionChange) => {
                                const justSignedIn = Boolean(sessionChange?.user);
                                currentUser = sessionChange?.user ?? null;
                                authInitialized = true;
                                if (currentUser) {
                                        authWaiting = false;
                                }

                                void (async () => {
                                        await syncUserSignatureStatus();
                                        if (justSignedIn && currentUser && !hasSignedWithCurrentUser && hasSignIntent()) {
                                                focusSignatureWall();
                                                setSignIntent(false);
                                                modalOpen = true;
                                        }
                                })();
                        });

                        unsubscribeAuth = () => auth.data.subscription.unsubscribe();
                };

                void setup();

                return () => {
                        unsubscribeAuth?.();
                };
        });

        function openModal() {
                errorMessage = '';

                if (!supabase) {
                        errorMessage = FOOTER_ERRORS.SUPABASE_NOT_CONFIGURED;
                        return;
                }

                // If initial session hydration is still in progress, resolve it before
                // deciding whether this visitor needs the sign-in prompt.
                if (!authInitialized) {
                        authWaiting = true;
                        void resolveSignatureAccess();
                        return;
                }

                if (currentUser) {
                        if (hasSignedWithCurrentUser) {
                                errorMessage = FOOTER_ERRORS.ALREADY_SIGNED;
                                setSignIntent(false);
                                return;
                        }

                        setSignIntent(false);
                        modalOpen = true;
                        void syncUserSignatureStatus();
                        return;
                }

                // Session hydration is complete: show the prompt only for signed-out users.
                authPromptOpen = true;
        }

        async function resolveSignatureAccess() {
                await refreshSession();
                authInitialized = true;

                if (!currentUser) {
                        authWaiting = false;
                        authPromptOpen = true;
                        return;
                }

                await syncUserSignatureStatus();
                authWaiting = false;
                if (hasSignedWithCurrentUser) {
                        errorMessage = FOOTER_ERRORS.ALREADY_SIGNED;
                        return;
                }

                setSignIntent(false);
                modalOpen = true;
        }

        function closeModal() {
                modalOpen = false;
                authPromptOpen = false;
                errorMessage = '';
        }

        async function continueToSignIn() {
                authPromptOpen = false;
                authWaiting = true;
                await signInWithGoogle();
        }

        async function signInWithGoogle() {
                if (!supabase || typeof window === 'undefined') return;

                const redirectTo = buildAuthRedirectUrl(true);
                if (!redirectTo) return;
                setSignIntent(true);

                const { error } = await supabase.auth.signInWithOAuth({
                        provider: 'google',
                        options: {
                                redirectTo,
                                queryParams: { prompt: 'select_account' }
                        }
                });

                if (error) {
                        authWaiting = false;
                        setSignIntent(false);
                        if (error.message.toLowerCase().includes('unsupported provider')) {
                                errorMessage = FOOTER_ERRORS.GOOGLE_PROVIDER_DISABLED;
                                return;
                        }

                        errorMessage = error.message;
                }
        }

        async function refreshSession() {
                if (!supabase) return;
                const {
                        data: { session },
                        error
                } = await supabase.auth.getSession();

                if (error) {
                        errorMessage = error.message;
                        return;
                }

                currentUser = session?.user ?? null;

                if (!currentUser) {
                        const {
                                data: { user },
                                error: userError
                        } = await supabase.auth.getUser();

                        if (user) {
                                currentUser = user;
                        }

                        if (userError && !/session|jwt|auth session/i.test(userError.message)) {
                                errorMessage = userError.message;
                        }
                }
        }

        async function waitForSessionHydration() {
                for (let i = 0; i < 20; i += 1) {
                        await refreshSession();
                        if (currentUser) {
                                await syncUserSignatureStatus();
                                return true;
                        }
                        await new Promise((resolve) => setTimeout(resolve, 250));
                }

                return false;
        }

        function focusSignatureWall() {
                if (typeof window === 'undefined') return;
                window.requestAnimationFrame(() => {
                        document
                                .getElementById('signature-wall')
                                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
        }

        async function syncUserSignatureStatus() {
                if (!supabase || !currentUser) {
                        hasSignedWithCurrentUser = false;
                        return;
                }

                try {
                        hasSignedWithCurrentUser = await userHasSignature(supabase, currentUser.id);
                } catch (error: unknown) {
                        authWaiting = false;
                        hasSignedWithCurrentUser = false;
                        errorMessage = error instanceof Error ? error.message : String(error);
                        return;
                }
                authWaiting = false;
        }

        async function loadSignatures() {
                loading = true;
                errorMessage = '';

                if (!supabase) {
                        errorMessage = FOOTER_ERRORS.SUPABASE_NOT_CONFIGURED;
                        loading = false;
                        return;
                }

                try {
                        signatures = await loadFooterSignatures(supabase);
                } catch (error: unknown) {
                        errorMessage = error instanceof Error ? error.message : String(error);
                        signatures = [];
                }
                loading = false;
        }

        async function submitSignature(event: CustomEvent<SignaturePayload>) {
                saving = true;
                errorMessage = '';

                try {
                        if (!supabase) {
                                throw new Error(FOOTER_ERRORS.SUPABASE_NOT_CONFIGURED_SESSION);
                        }

                        if (!currentUser) {
                                throw new Error(FOOTER_ERRORS.AUTH_REQUIRED);
                        }

                        if (hasSignedWithCurrentUser) {
                                throw new Error(FOOTER_ERRORS.ALREADY_SIGNED);
                        }

                        await insertFooterSignature(supabase, currentUser.id, event.detail);

                        hasSignedWithCurrentUser = true;
                        await loadSignatures();
                        modalOpen = false;
                } catch (error: unknown) {
                        errorMessage = error instanceof Error ? error.message : FOOTER_ERRORS.SAVE_FAILED;
                } finally {
                        saving = false;
                }
        }
</script>

<SignatureWall
        {signatures}
        {loading}
        errorMessage={wallErrorMessage}
        hideAddButton={hideAddSignatureButton}
        on:open={openModal}
/>

<footer class="wrapper">
        {#if visitorCount !== null}
                <div class="visitor-badge">
                        <span class="visitor-dot"></span>
                        <span class="visitor-label">{visitorCount.toLocaleString()} souls have wandered here</span>
                </div>
        {/if}
        <h6 class="footer-meta">
                Made with 💗 by Nasir Lone
        </h6>
</footer>

{#if authPromptOpen}
<div class="signature-auth-backdrop" role="presentation" on:click|self={closeModal}>
<section class="signature-auth-prompt" role="dialog" aria-modal="true" aria-labelledby="signature-auth-title">
<button type="button" class="signature-auth-close" on:click={closeModal} aria-label="Close">×</button>
<span class="signature-auth-mark" aria-hidden="true">✦</span>
<h3 id="signature-auth-title">One little thing first</h3>
<p>Sign in to your 9cr account to leave your signature on this little corner of the internet.</p>
<button type="button" class="signature-auth-continue" on:click={continueToSignIn}>Continue with Google ↗</button>
<button type="button" class="signature-auth-later" on:click={closeModal}>Maybe later</button>
</section></div>
{/if}
<SignatureModal
        open={modalOpen}
        {saving}
        {errorMessage}
        signedInEmail={currentUser?.email ?? ''}
        on:close={closeModal}
        on:submit={submitSignature}
/>

<style lang="scss">
        .signature-auth-backdrop { position:fixed; inset:0; z-index:1001; display:grid; place-items:center; padding:1rem; background:rgba(8,10,16,.62); backdrop-filter:blur(12px); }
        .signature-auth-prompt { position:relative; width:min(100%,390px); padding:2rem 1.5rem 1.4rem; border:1px solid var(--elevation-four); border-radius:22px; background:var(--bg-color); color:var(--text-primary); text-align:center; box-shadow:0 28px 80px rgba(0,0,0,.32); }
        .signature-auth-prompt h3 { margin:.55rem 0; font-size:1.35rem; }
        .signature-auth-prompt p { margin:0 0 1.35rem; color:var(--text-secondary); font-size:.9rem; line-height:1.55; }
        .signature-auth-mark { display:inline-grid; place-items:center; width:2.6rem; height:2.6rem; border-radius:50%; background:var(--elevation-one); color:var(--accent); font-size:1.35rem; }
        .signature-auth-close { position:absolute; top:.8rem; right:.8rem; border:0; background:transparent; color:var(--text-secondary); font-size:1.4rem; cursor:pointer; }
        .signature-auth-continue,.signature-auth-later { width:100%; min-height:2.8rem; border-radius:11px; font:inherit; cursor:pointer; }
        .signature-auth-continue { border:1px solid var(--accent); background:var(--accent); color:var(--bg-color); font-weight:600; }
        .signature-auth-later { margin-top:.45rem; border:1px solid transparent; background:transparent; color:var(--text-secondary); }
        hr {
                background-color: var(--elevation-one);
                height: 1px;
                border: 0;
                width: 100%;
                margin-bottom: 4rem;

                @media screen and (max-width: 768px) {
                        margin-bottom: 3rem;
                }
        }

        footer {
                padding-bottom: 2.4rem;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                gap: 0.75rem;

                @media screen and (max-width: 768px) {
                        flex-direction: column;
                }
        }

        .footer-meta {
                text-align: center;
                line-height: 2.5rem;
                margin-top: 0;
        }

        .footer-meta span {
                font-family: var(--font-two);
                background-color: var(--elevation-one);
                border-radius: 7px;
                padding: 0.15rem 0.5rem 0.15rem;
                width: fit-content;
                margin-left: 1rem;
                margin-right: 0.4rem;
        }

        .footer-meta a {
                transition: 0.3s var(--bezier-one);
                font-family: var(--font-two);
                text-decoration: none;
                color: var(--text-secondary);
                font-size: 0.9rem;
                border-radius: 7px;
                padding: 0.15rem 0.5rem 0.15rem;

                &:hover {
                        font-weight: 400;
                        background-color: var(--accent);
                        color: var(--elevation-one);
                        border-radius: 7px;
                        width: fit-content;
                }
        }

        .visitor-badge {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.35rem 1rem;
                border-radius: 50px;
                background: var(--elevation-one);
                border: 1px solid rgba(255,255,255,0.06);
                animation: fadeInUp 0.6s ease;
        }

        .visitor-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #4ade80;
                box-shadow: 0 0 8px #4ade8080;
                animation: pulse 2s ease infinite;
        }

        .visitor-label {
                font-size: 0.75rem;
                color: var(--text-secondary);
                opacity: 0.8;
                font-family: var(--font-two);
                letter-spacing: 0.3px;
        }

        @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse {
                0%, 100% { opacity: 1; box-shadow: 0 0 8px #4ade8080; }
                50% { opacity: 0.5; box-shadow: 0 0 4px #4ade8040; }
        }
</style>