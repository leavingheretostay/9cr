<script lang="ts">
  // Static, illustrative community preview. Real posts will be connected later.
  const previewLabel = 'Preview of community post formats';
</script>

<section class="community-preview wrapper" aria-labelledby="community-heading">
  <div class="community-heading">
    <div><p class="community-eyebrow">A SPACE TO SHARE</p><h2 id="community-heading">From the community</h2><p class="community-intro">Ideas, images and little things worth making.</p></div>
    <span class="community-mark" aria-hidden="true">✳</span>
  </div>
  <div class="drop-gallery" aria-label={previewLabel} role="region" tabindex="0">
    <article class="drop-card drop-feature">
      <div class="drop-art drop-image-art" aria-hidden="true"><span class="art-orbit orbit-one"></span><span class="art-orbit orbit-two"></span><span class="art-sun"></span><span class="art-horizon"></span><span class="art-caption">STUDY / 001</span></div>
      <div class="drop-card-meta"><span class="drop-type"><span class="type-dot image-dot"></span>Image drop</span><span class="drop-index">01</span></div>
      <h3>Visual stories</h3><p>Photography, artwork and moments worth keeping.</p>
    </article>
    <article class="drop-card drop-code">
      <div class="code-art" aria-label="Illustrative code snippet">
        <div class="code-topline"><span></span><span></span><span></span><small>little-interaction.js</small></div>
        <pre><code><span class="code-purple">const</span> <span class="code-blue">makeItMove</span> = () =&gt; &#123;
  <span class="code-purple">return</span> &#123;
    <span class="code-green">feel</span>: <span class="code-yellow">'alive'</span>,
    <span class="code-green">motion</span>: <span class="code-yellow">'gentle'</span>
  &#125;;
&#125;;</code></pre><span class="code-watermark">&lt;/&gt;</span>
      </div>
      <div class="drop-card-meta"><span class="drop-type"><span class="type-dot code-dot"></span>Code drop</span><span class="drop-index">02</span></div>
      <h3>Things that work</h3><p>Small snippets, experiments and useful ideas.</p>
    </article>
    <article class="drop-card drop-mixed">
      <div class="mixed-art" aria-hidden="true"><div class="mixed-paper"><span class="mixed-label">FIELD NOTES</span><span class="mixed-line"></span><span class="mixed-line short"></span><span class="mixed-scribble">✳</span><span class="mixed-foot">IMAGE + WORDS</span></div><span class="mixed-shadow"></span></div>
      <div class="drop-card-meta"><span class="drop-type"><span class="type-dot mixed-dot"></span>Mixed drop</span><span class="drop-index">03</span></div>
      <h3>Ideas in progress</h3><p>Pair an image with code, notes or a story.</p>
    </article>
  </div>
  <div class="community-foot"><span>COMMUNITY PREVIEW · A NEW CORNER OF 9CR</span><span class="community-foot-mark" aria-hidden="true">✦</span></div>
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
</style>