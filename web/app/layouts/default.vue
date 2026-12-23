<template>
  <div>
    <Preloader />
    <PageTransition />
    <a class="skip" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
    <ContactDock />
  </div>
</template>

<style>
.skip { position: fixed; left: 16px; top: -60px; z-index: 10000; background: var(--lime); color: var(--night); padding: 10px 16px; border-radius: 8px; transition: top 0.3s; font-weight: 600; }
.skip:focus { top: 16px; }
</style>
