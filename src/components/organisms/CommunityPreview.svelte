<script lang="ts">
  import { onMount } from 'svelte';
  import { supabase } from '../../util/supabase';

  type FeaturedArtwork = {
    id: string;
    title: string;
    description: string;
    altText: string;
    url: string;
    createdAt: string;
  };

  let featured: FeaturedArtwork | null = null;
  let featuredLoading = true;
  let featuredUnavailable = false;

  onMount(() => {
    let alive = true;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let renewTimer: ReturnType<typeof setInterval> | undefined;
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | undefined;

    async function loadLatestArtwork() {
      if (!supabase) {
        featuredLoading = false;
        featuredUnavailable = true;
        return;
      }

      try {
        // updated_at advances when moderation publishes the collection, so the newest approved drop wins.
        const { data: collection, error: collectionError } = await supabase
          .from('museum_collections')
          .select('id,title,description,created_at,updated_at')
          .eq('status', 'published')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (!alive) return;
        if (collectionError) throw collectionError;
        if (!collection) {
          featured = null;
          featuredUnavailable = false;
          featuredLoading = false;
          return;
        }

        const { data: image, error: imageError } = await supabase
          .from('museum_images')
          .select('id,alt_text,position')
          .eq('collection_id', collection.id)
          .eq('moderation_status', 'approved')
          .order('position', { ascending: true })
          .limit(1)
          .maybeSingle();

        if (!alive) return;
        if (imageError) throw imageError;
        if (!image) {
          featured = null;
          featuredLoading = false;
          return;
        }

        const { data: signedData, error: signedError } = await supabase.functions.invoke('museum-image-url', {
          body: { imageIds: [image.id] }
        });

        if (!alive) return;
        if (signedError) throw signedError;
        const url = signedData?.urls?.[image.id];
        if (!url) throw new Error('The latest Museum artwork is not available right now.');

        featured = {
          id: collection.id,
          title: collection.title,
          description: collection.description || 'A new piece from the 9cr community.',
          altText: image.alt_text || collection.title,
          url,
          createdAt: collection.updated_at || collection.created_at
        };
        featuredUnavailable = false;
      } catch (error) {
        console.warn('9cr could not refresh the latest Museum artwork.', error);
        if (!featured) featuredUnavailable = true;
      } finally {
        if (alive) featuredLoading = false;
      }
    }

    function scheduleRefresh() {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => { void loadLatestArtwork(); }, 220);
    }

    void loadLatestArtwork();
    if (supabase) {
      channel = supabase
        .channel('9cr-home-museum-latest')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'museum_collections' }, scheduleRefresh)
        .subscribe();
      // Keep the preview fresh if Realtime is temporarily disconnected.
      pollTimer = setInterval(scheduleRefresh, 45000);
      // Signed image URLs expire after 30 minutes; renew them before expiry.
      renewTimer = setInterval(scheduleRefresh, 25 * 60 * 1000);
    }

    return () => {
      alive = false;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (renewTimer) clearInterval(renewTimer);
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  });
</script>

<section class="community-preview" aria-labelledby="community-heading">
  <div class="community-heading">
    <div>
      <p class="community-eyebrow">THE 9CR MUSEUM</p>
      <h2 id="community-heading">Fresh from the Museum</h2>
      <p class="community-intro">The newest approved artwork from the community, right here on the home screen.</p>
    </div>
    <span class="community-mark" aria-hidden="true">✳</span>
  </div>

  <div class="drop-gallery">
    <article class="drop-card drop-feature">
      <a class="latest-museum-art" href="/museum" aria-label="Explore the latest artwork in the 9cr Museum">
        {#if featured?.url}
          <img src={featured.url} alt={featured.altText} loading="lazy" />
        {:else}
          <div class="latest-museum-placeholder" aria-hidden="true">
            <span class="placeholder-orbit orbit-a"></span>
            <span class="placeholder-orbit orbit-b"></span>
            <span class="placeholder-spark">✳</span>
            <span class="placeholder-caption">{featuredLoading ? 'FINDING THE LATEST WORK' : 'A PLACE FOR YOUR ART'}</span>
          </div>
        {/if}
        <span class="latest-museum-label"><span class="latest-live-dot"></span>{featured ? 'LATEST APPROVED DROP' : 'FROM THE 9CR MUSEUM'}</span>
        <span class="latest-museum-arrow" aria-hidden="true">↗</span>
      </a>
      <div class="drop-card-meta">
        <span class="drop-type"><span class="type-dot image-dot"></span>Latest artwork</span>
        <span class="drop-index">{featured ? new Date(featured.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '01'}</span>
      </div>
      <h3>{featured?.title ?? (featuredLoading ? 'Finding the latest artwork' : 'A space for new work')}</h3>
      <p>{featured?.description ?? (featuredUnavailable ? 'The Museum preview will return as soon as the community feed is available.' : 'Newly approved images and collections will take this place as they arrive.')}</p>
      {#if featuredUnavailable}
        <small class="museum-preview-note">The live preview is temporarily unavailable.</small>
      {/if}
    </article>

    <aside class="museum-note">
      <span class="museum-note-kicker">ALWAYS IN MOTION</span>
      <h3>One place. A new story every time.</h3>
      <p>When a new collection passes review, its artwork takes this featured spot. The previous feature makes way for the newest one.</p>
      <a href="/museum">Explore the Museum <span aria-hidden="true">↗</span></a>
      <small>Community submissions appear here after approval.</small>
    </aside>
  </div>

  <div class="community-foot">
    <span>THE LATEST APPROVED WORK · UPDATED LIVE</span>
    <span class="community-foot-mark" aria-hidden="true">✦</span>
  </div>
</section>
<style lang="scss">
.community-preview{position:relative;width:100vw!important;max-width:none;margin-top:clamp(4rem,8vw,7rem);margin-left:calc(50% - 50vw);padding-inline:max(1.25rem,calc((100vw - 62rem)/2));box-sizing:border-box}
.community-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;margin-bottom:2rem}
.community-eyebrow{margin:0 0 .65rem;color:var(--text-secondary);font:600 .64rem/1.4 var(--font-two);letter-spacing:.16em}
.community-heading h2{margin:0}
.community-intro{margin:.65rem 0 0;max-width:34rem;color:var(--text-secondary);font-size:1rem}
.community-mark{display:grid;place-items:center;width:3rem;height:3rem;flex:0 0 auto;border:1px solid color-mix(in srgb,var(--text-primary) 15%,transparent);border-radius:50%;color:var(--accent);font-size:1.4rem;box-shadow:0 8px 22px rgba(0,0,0,.08),inset 0 1px rgba(255,255,255,.35)}
.drop-gallery{display:grid;grid-template-columns:1.18fr 1fr 1fr;align-items:stretch;gap:1.15rem;perspective:1200px}
.drop-card{min-width:0;padding:.75rem .75rem 1.1rem;border:1px solid color-mix(in srgb,var(--text-primary) 13%,transparent);border-radius:1.35rem;background:linear-gradient(145deg,color-mix(in srgb,var(--bg-color) 78%,white 8%),color-mix(in srgb,var(--elevation-one) 86%,transparent));box-shadow:0 20px 42px rgba(0,0,0,.09),0 5px 12px rgba(0,0,0,.05),inset 0 1px rgba(255,255,255,.42);transform:translateY(0) rotateX(1deg);transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s ease,border-color .35s ease}
.drop-card:hover{transform:translateY(-6px) rotateX(0);box-shadow:0 28px 48px rgba(0,0,0,.13),0 8px 16px rgba(0,0,0,.06),inset 0 1px rgba(255,255,255,.48);border-color:color-mix(in srgb,var(--accent) 35%,transparent)}
.drop-art,.code-art,.mixed-art{position:relative;height:clamp(10rem,18vw,14rem);overflow:hidden;border-radius:.9rem}
.drop-image-art{isolation:isolate;background:radial-gradient(ellipse at 70% 24%,rgba(238,203,156,.8),transparent 18%),linear-gradient(155deg,#263b48 0%,#657c7d 45%,#d3a98a 100%)}
.drop-image-art:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,20,29,.05),rgba(8,20,29,.42))}
.art-sun{position:absolute;width:4.3rem;aspect-ratio:1;top:18%;right:21%;border-radius:50%;background:radial-gradient(circle at 35% 32%,#fff0d3,#d9a77b 68%,rgba(217,167,123,.2));box-shadow:0 0 42px rgba(255,216,173,.45)}
.art-horizon{position:absolute;left:-8%;right:-8%;bottom:-28%;height:72%;border-radius:50% 50% 0 0;background:linear-gradient(155deg,#182b36,#334c50 55%,#172b35);transform:rotate(-8deg);box-shadow:0 -12px 30px rgba(14,28,35,.18)}
.art-orbit{position:absolute;z-index:1;width:78%;height:46%;left:10%;top:27%;border:1px solid rgba(255,255,255,.42);border-radius:50%;transform:rotate(-24deg)}
.orbit-two{width:58%;height:68%;left:22%;top:15%;transform:rotate(46deg);border-color:rgba(255,255,255,.22)}
.art-caption{position:absolute;z-index:2;left:1rem;bottom:.85rem;color:rgba(255,255,255,.75);font:500 .55rem var(--font-two);letter-spacing:.16em}
.code-art{padding:1.1rem .9rem;background:radial-gradient(circle at 100% 0%,rgba(111,104,180,.28),transparent 45%),#171923;color:#e4e7f0;box-shadow:inset 0 1px rgba(255,255,255,.1)}
.code-topline{display:flex;align-items:center;gap:.28rem;margin-bottom:1.25rem}
.code-topline>span{width:.38rem;height:.38rem;border-radius:50%;background:#777b8c;opacity:.7}
.code-topline small{margin-left:.45rem;color:#9298aa;font:.55rem var(--font-two)}
.code-art pre{position:relative;z-index:1;white-space:pre-wrap;font:clamp(.57rem,1vw,.72rem)/1.85 var(--font-two);letter-spacing:-.04em}
.code-purple{color:#c6a7ff}.code-blue{color:#9cc9ff}.code-green{color:#8dd9b5}.code-yellow{color:#e8c88d}
.code-watermark{position:absolute;right:.8rem;bottom:.4rem;color:rgba(255,255,255,.055);font:700 3.7rem var(--font-two)}
.mixed-art{display:grid;place-items:center;background:radial-gradient(ellipse at 50% 110%,rgba(168,148,116,.2),transparent 60%),linear-gradient(135deg,#d9d0bf,#aaa28f)}
.mixed-paper{position:relative;z-index:1;width:63%;height:82%;padding:1rem;transform:rotate(-5deg);background:linear-gradient(145deg,#f5f0e5,#e6dece);color:#4a4b45;box-shadow:0 15px 22px rgba(40,35,25,.2),inset 0 1px rgba(255,255,255,.8)}
.mixed-label,.mixed-foot{display:block;font:600 .48rem var(--font-two);letter-spacing:.12em}
.mixed-line{display:block;width:80%;height:1px;margin-top:1.05rem;background:rgba(57,58,52,.28)}.mixed-line.short{width:54%;margin-top:.55rem}
.mixed-scribble{position:absolute;right:1rem;top:35%;color:#8b927e;font-size:2.3rem;transform:rotate(12deg)}
.mixed-foot{position:absolute;bottom:.8rem;left:1rem;color:#85877b}
.mixed-shadow{position:absolute;width:58%;height:18%;bottom:5%;border-radius:50%;background:rgba(34,29,20,.2);filter:blur(12px)}
.drop-card-meta{display:flex;justify-content:space-between;align-items:center;margin:.9rem .15rem .6rem}
.drop-type{display:flex;align-items:center;gap:.4rem;color:var(--text-secondary);font:600 .57rem var(--font-two);letter-spacing:.07em;text-transform:uppercase}
.type-dot{width:.42rem;height:.42rem;border-radius:50%}.image-dot{background:#a8b6a3}.code-dot{background:#a99bd7}.mixed-dot{background:#c49c72}
.drop-index{color:var(--text-secondary);opacity:.55;font:.55rem var(--font-two)}
.drop-card h3{margin:.2rem .15rem .3rem;font-size:1.05rem;letter-spacing:-.035em}
.drop-card>p{margin:0 .15rem;color:var(--text-secondary);font-size:.82rem;line-height:1.5}
.community-foot{display:flex;justify-content:space-between;align-items:center;margin-top:1.1rem;padding:.85rem .2rem 0;border-top:1px solid color-mix(in srgb,var(--text-secondary) 18%,transparent);color:var(--text-secondary);font:.56rem var(--font-two);letter-spacing:.11em;opacity:.8}
.community-foot-mark{color:var(--accent);font-size:.85rem}
@media(max-width:760px){.drop-gallery{grid-template-columns:1fr 1fr;gap:.8rem}.drop-feature{grid-column:1/-1}.drop-art,.code-art,.mixed-art{height:clamp(9rem,34vw,12rem)}.drop-feature .drop-art{height:clamp(12rem,52vw,17rem)}.community-heading{margin-bottom:1.4rem}.drop-card{border-radius:1.1rem;padding:.6rem .6rem .9rem}.drop-card h3{font-size:.95rem}.drop-card>p{font-size:.76rem}}
@media(max-width:430px){.community-preview{padding-inline:12px}.drop-gallery{grid-auto-flow:column;grid-auto-columns:min(82vw,340px);grid-template-columns:none;width:auto;margin-inline:-12px;padding:.35rem 12px 1.15rem;overflow-x:auto;overflow-y:visible;scroll-snap-type:x mandatory;scroll-padding-inline:12px;scrollbar-width:none;overscroll-behavior-inline:contain;-webkit-overflow-scrolling:touch}.drop-gallery::-webkit-scrollbar{display:none}.drop-card,.drop-feature{grid-column:auto;scroll-snap-align:start}.drop-card:active{transform:translateY(-2px) scale(.99)}.drop-art,.code-art,.mixed-art,.drop-feature .drop-art{height:12.5rem}.drop-card{padding:.7rem .7rem 1rem}.drop-card>p{font-size:.82rem}.drop-gallery:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:1rem}}
@media(prefers-reduced-motion:reduce){.drop-card{transition:none}}

/* Single live Museum feature: the newest approved community collection owns this slot. */
.drop-gallery{grid-template-columns:minmax(0,1.2fr) minmax(250px,.8fr);gap:1.15rem;align-items:stretch}
.drop-feature{display:flex;flex-direction:column}
.latest-museum-art{position:relative;display:block;min-height:clamp(15rem,31vw,25rem);overflow:hidden;border-radius:1rem;background:linear-gradient(145deg,#253c46,#667d7b 52%,#d4ad8c);isolation:isolate}
.latest-museum-art>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .65s cubic-bezier(.2,.7,.2,1);z-index:0}
.latest-museum-art:hover>img{transform:scale(1.035)}
.latest-museum-art:after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(4,12,18,.3),transparent 35%,rgba(4,12,18,.42))}
.latest-museum-placeholder{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 70% 22%,rgba(244,213,169,.75),transparent 17%),linear-gradient(155deg,#263b48 0%,#657c7d 48%,#d3a98a 100%)}
.latest-museum-placeholder:before{content:"";position:absolute;left:-10%;right:-10%;bottom:-40%;height:80%;border-radius:50% 50% 0 0;background:linear-gradient(155deg,#182b36,#334c50 55%,#172b35);transform:rotate(-8deg)}
.placeholder-orbit{position:absolute;width:66%;height:43%;border:1px solid #ffffff70;border-radius:50%;transform:rotate(-24deg)}
.placeholder-orbit.orbit-b{width:48%;height:65%;transform:rotate(46deg);border-color:#ffffff45}
.placeholder-spark{z-index:1;color:#fff9;font-size:3.5rem}
.placeholder-caption{position:absolute;z-index:2;left:1.2rem;bottom:1rem;color:#ffffffb8;font:500 .58rem var(--font-two);letter-spacing:.16em}
.latest-museum-label{position:absolute;z-index:2;top:1rem;left:1rem;display:flex;align-items:center;gap:.5rem;padding:.55rem .75rem;border:1px solid #ffffff55;border-radius:999px;background:#11182770;color:#fff;font:600 .58rem var(--font-two);letter-spacing:.1em;backdrop-filter:blur(12px)}
.latest-live-dot{width:.42rem;height:.42rem;border-radius:50%;background:#9fe0b4;box-shadow:0 0 0 4px #9fe0b42a}
.latest-museum-arrow{position:absolute;z-index:2;right:1rem;bottom:1rem;display:grid;place-items:center;width:2.65rem;height:2.65rem;border:1px solid #ffffff70;border-radius:50%;background:#11182765;color:white;font-size:1.25rem;backdrop-filter:blur(12px);transition:transform .2s ease,background .2s ease}
.latest-museum-art:hover .latest-museum-arrow{transform:translate(2px,-2px);background:#111827a0}
.drop-feature h3{margin-top:.15rem}
.museum-preview-note{margin:.45rem .15rem 0;color:var(--text-secondary);font-size:.7rem}
.museum-note{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;min-height:100%;padding:clamp(1.4rem,4vw,2.6rem);border:1px solid color-mix(in srgb,var(--text-primary) 12%,transparent);border-radius:1.35rem;background:linear-gradient(145deg,color-mix(in srgb,var(--bg-color) 78%,white 7%),color-mix(in srgb,var(--elevation-one) 86%,transparent));box-shadow:0 20px 42px rgba(0,0,0,.07),inset 0 1px rgba(255,255,255,.35)}
.museum-note-kicker{color:var(--accent);font:600 .62rem var(--font-two);letter-spacing:.15em}
.museum-note h3{margin:1.2rem 0 .75rem;font-size:clamp(1.5rem,3vw,2.2rem);line-height:1.12;letter-spacing:-.055em}
.museum-note p{margin:0;color:var(--text-secondary);font-size:.92rem;line-height:1.7}
.museum-note>a{display:inline-flex;align-items:center;gap:.65rem;margin-top:1.5rem;padding:.8rem 1.05rem;border:1px solid color-mix(in srgb,var(--accent) 45%,transparent);border-radius:999px;color:var(--text-primary);text-decoration:none;font-size:.8rem;transition:background .2s ease,transform .2s ease}
.museum-note>a:hover{background:color-mix(in srgb,var(--accent) 10%,transparent);transform:translateY(-2px)}
.museum-note>a span{color:var(--accent)}
.museum-note>small{margin-top:auto;padding-top:2rem;color:var(--text-secondary);font-size:.68rem;line-height:1.5}
@media(max-width:760px){.drop-gallery{grid-template-columns:1fr;gap:.85rem}.latest-museum-art{min-height:clamp(14rem,62vw,22rem)}.museum-note{min-height:0;padding:1.4rem}.museum-note>small{padding-top:1.4rem}}

@media(max-width:430px){.drop-gallery{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:1fr;width:100%;margin:0;padding:0;overflow:visible;scroll-snap-type:none}.drop-card{width:100%}}
</style>