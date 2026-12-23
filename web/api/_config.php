<?php
// ─────────────────────────────────────────────────────────────────────────────
//  Strichland website: dashboard / API settings
// ─────────────────────────────────────────────────────────────────────────────
return [
    // Password for the very first dashboard login (/admin). The dashboard asks for
    // a new password straight after, and this one stops working once it is changed.
    'initial_password' => 'Strichland-Setup-2026',

    // Where contact-form messages and job applications are emailed (they are also
    // always saved in the dashboard inbox). Leave empty to use the contact email
    // set in the dashboard.
    'notify_email' => '',

    // "From" address for those emails. Use an address on the site's own domain,
    // or many mail servers will reject the message.
    'mail_from' => 'website@strichlandlp.com',

    // Largest upload accepted, in megabytes (photos and CVs).
    'max_upload_mb' => 8,
];
