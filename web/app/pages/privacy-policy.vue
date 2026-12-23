<script setup>
// Draft prepared for Strichland Law Practice to review and approve before launch.
usePage({
  title: 'Privacy Policy | Strichland Law Practice',
  description: 'How Strichland Law Practice collects, uses and protects personal information shared through this website, in line with the Nigeria Data Protection Act 2023.',
  path: '/privacy-policy',
  crumbs: [{ name: 'Privacy policy', path: '/privacy-policy' }],
})
const { contact } = useContact()
const updated = '23 December 2026'
</script>

<template>
  <div>
    <PageHero eyebrow="Legal" :crumbs="[{ name: 'Privacy policy' }]" :lead="`Last updated ${updated}`">
      <span class="ln"><span>Privacy policy</span></span>
    </PageHero>
    <section class="section">
      <div class="wrap pp">
        <div class="prose">
          <p>Strichland Law Practice (“we”, “us”) respects your privacy. This policy explains what personal information we collect through this website, why we collect it, and the choices you have. We process personal data in line with the Nigeria Data Protection Act 2023 and the rules of professional conduct that govern legal practitioners in Nigeria.</p>

          <h2>Information we collect</h2>
          <ul>
            <li><strong>Consultation requests:</strong> your name, email address, phone number, the type of matter and the message you send us.</li>
            <li><strong>Job applications:</strong> your name, contact details, the role you are interested in, your message and the CV you upload.</li>
            <li><strong>Newsletter sign-ups:</strong> your email address.</li>
            <li><strong>Technical information:</strong> like most websites, our server records basic technical data (such as IP address, browser type and pages visited) to keep the site secure and working. Where enabled, we also use Google Analytics to understand, in aggregate, how visitors use the site.</li>
          </ul>
          <p>Please do not send confidential or sensitive details about a legal matter through the website. A lawyer–client relationship is only formed once we have agreed terms of engagement with you.</p>

          <h2>How we use your information</h2>
          <ul>
            <li>To respond to your enquiry and arrange a consultation.</li>
            <li>To assess job applications.</li>
            <li>To send our newsletter, if you asked for it — every issue includes a way to unsubscribe.</li>
            <li>To keep this website secure and improve how it works.</li>
          </ul>
          <p>We rely on your consent, on steps you ask us to take before entering into an engagement, and on our legitimate interest in running a secure website.</p>

          <h2>Sharing</h2>
          <p>We do not sell your personal information. We share it only with service providers who help us run this website (such as our web host and email provider), under obligations of confidentiality, or where the law requires us to.</p>
          <p>Some pages use third-party services that receive your IP address when they load: Google Fonts (typefaces), Google Maps (the map on our contact page) and WhatsApp (if you choose to message us there).</p>

          <h2>How long we keep it</h2>
          <p>We keep enquiries for as long as needed to respond and for our records, applications for up to 12 months unless we agree otherwise with you, and newsletter addresses until you unsubscribe.</p>

          <h2>Your rights</h2>
          <p>You may ask to access, correct or delete the personal information we hold about you, withdraw your consent, or object to how we use it. You may also complain to the Nigeria Data Protection Commission.</p>

          <h2>Security</h2>
          <p>This website is served over HTTPS. Form submissions are stored on our server in protected storage, and uploaded CVs are not publicly accessible.</p>

          <h2>Contact us</h2>
          <p>For any privacy question or request, email <a :href="`mailto:${contact.email}`">{{ contact.email }}</a><template v-if="contact.offices?.[0]"> or write to us at {{ contact.offices[0].address }}</template>.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pp { max-width: 820px; }
</style>
