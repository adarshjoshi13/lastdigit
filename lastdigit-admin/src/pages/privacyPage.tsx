import { Link } from 'react-router-dom'
import './PrivacyPage.css'

export default function PrivacyPage() {
    return (
        <main className="simple-page privacy-page">
            <Link className="back-link" to="/">← Home</Link>

            <span className="simple-kicker">Privacy Policy</span>
            <h1>Last Digit Lottery</h1>
            <p className="privacy-updated">Last updated: November 30, 2026</p>

            <section className="privacy-section">
                <p className="privacy-intro">
                    Thank you for using <strong>Last Digit Lottery</strong>. We built this
                    app to help you quickly check lottery draw results — nothing more. This
                    Privacy Policy explains honestly what data is collected, how it is used,
                    and what your rights are. We have written it in plain language so you
                    can actually understand it.
                </p>
            </section>

            {/* ── 1 ── */}
            <section className="privacy-section">
                <h2>1. Who We Are</h2>
                <p>
                    Last Digit Lottery is an independent Android application that displays
                    official lottery draw results for Singapore Pools, Dear Lottery, and
                    related draws. The app is published on the Google Play Store and is
                    operated by the developer reachable at the contact address at the
                    bottom of this page.
                </p>
            </section>

            {/* ── 2 ── */}
            <section className="privacy-section">
                <h2>2. Information We Collect</h2>

                <h3>2a. Information you provide</h3>
                <p>
                    When you type a ticket number into the Lottery Checker, that number is
                    processed <strong>entirely on your device</strong>. It is never uploaded
                    to our servers or shared with any third party. We do not create
                    accounts, we do not ask for your name, email, or phone number, and we
                    do not store any form of user profile.
                </p>

                <h3>2b. Lottery result data</h3>
                <p>
                    To show you today's draw results, the app makes a standard network
                    request to our backend server. This request contains only routine HTTP
                    headers (such as your device's IP address, which is a normal part of
                    any internet connection). We do not log or store IP addresses beyond
                    the automatic short-term logs that any web server produces, and those
                    logs are not linked to any personal identity.
                </p>

                <h3>2c. Data we do NOT collect</h3>
                <p>
                    We do <strong>not</strong> collect your name, email, phone number,
                    location, contacts, photos, camera data, microphone data, device
                    identifier (IMEI / Android ID for our own purposes), or any other
                    personal information.
                </p>
            </section>

            {/* ── 3 ── */}
            <section className="privacy-section">
                <h2>3. Advertising — Google AdMob</h2>
                <p>
                    Last Digit Lottery shows advertisements to support free access to the
                    app. We use <strong>Google AdMob</strong> (provided by Google LLC) to
                    serve these ads. AdMob may collect and use certain information from
                    your device to show you relevant advertisements. This includes:
                </p>
                <ul className="privacy-list">
                    <li>
                        <strong>Advertising ID</strong> — a resettable, anonymous identifier
                        assigned by Android that AdMob uses to serve personalised ads. You
                        can reset or opt out of ad personalisation at any time in your
                        Android settings under <em>Privacy → Ads</em>.
                    </li>
                    <li>
                        <strong>Approximate location</strong> — derived from your IP address
                        (city/country level) so ads can be region-relevant. No GPS or
                        precise location is ever accessed.
                    </li>
                    <li>
                        <strong>App interaction signals</strong> — such as which ad formats
                        were shown and whether an ad was tapped. This helps Google optimise
                        ad delivery.
                    </li>
                </ul>
                <p>
                    Google AdMob's data practices are governed by{' '}
                    <strong>Google's Privacy Policy</strong>, available at{' '}
                    <a
                        href="https://policies.google.com/privacy"
                        className="privacy-link"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        policies.google.com/privacy
                    </a>
                    . We do not receive or store the ad data that Google collects. We only
                    receive aggregated, anonymised revenue reports.
                </p>
                <p>
                    The app displays three ad formats: a <strong>banner ad</strong> at the
                    bottom of the home screen, a standard{' '}
                    <strong>interstitial (full-screen) ad</strong> when navigating between
                    sections, and a <strong>rewarded interstitial ad</strong> that unlocks
                    certain result pages after viewing. No ad format accesses your camera,
                    microphone, or contacts.
                </p>
            </section>

            {/* ── 4 ── */}
            <section className="privacy-section">
                <h2>4. App Permissions</h2>
                <p>
                    The app requests the following Android permission:
                </p>
                <ul className="privacy-list">
                    <li>
                        <strong>INTERNET</strong> — required to fetch live lottery draw
                        results from our server and to load advertisements via Google AdMob.
                        Without this permission the app cannot function.
                    </li>
                </ul>
                <p>
                    The app does <strong>not</strong> request access to your camera,
                    microphone, contacts, call logs, SMS, files, precise GPS location,
                    body sensors, or any other sensitive Android permission.
                </p>
            </section>

            {/* ── 5 ── */}
            <section className="privacy-section">
                <h2>5. How We Use Information</h2>
                <p>
                    The only processing we carry out server-side is responding to requests
                    for lottery draw data. We use this to:
                </p>
                <ul className="privacy-list">
                    <li>Deliver up-to-date draw results to users of the app.</li>
                    <li>
                        Monitor server health (standard uptime and error logs that do not
                        contain personal information).
                    </li>
                </ul>
                <p>
                    We do not sell, rent, trade, or share your data with any third party
                    except as described in Section 3 (Google AdMob) and as required by law.
                </p>
            </section>

            {/* ── 6 ── */}
            <section className="privacy-section">
                <h2>6. Data Retention</h2>
                <p>
                    Because we do not collect personal data, there is nothing for us to
                    retain or delete on our end. Standard server access logs (IP address,
                    timestamp, requested endpoint) are automatically purged within
                    30 days. Your ticket numbers never leave your device and are not saved
                    anywhere by the app itself.
                </p>
            </section>

            {/* ── 7 ── */}
            <section className="privacy-section">
                <h2>7. Your Rights and Choices</h2>

                <h3>Opt out of personalised ads</h3>
                <p>
                    You can opt out of interest-based advertising on your Android device at
                    any time:
                </p>
                <ul className="privacy-list">
                    <li>
                        Go to <em>Settings → Google → Ads</em> (or{' '}
                        <em>Settings → Privacy → Ads</em> on Android 12+).
                    </li>
                    <li>
                        Tap <strong>"Delete advertising ID"</strong> or enable{' '}
                        <strong>"Opt out of Ads Personalisation"</strong>.
                    </li>
                </ul>
                <p>
                    After opting out you will still see ads, but they will be
                    non-personalised (contextual only).
                </p>

                <h3>Right to access / erasure</h3>
                <p>
                    If you believe we hold any personal data about you and wish to access
                    or delete it, please contact us using the email address below. We will
                    respond within 30 days.
                </p>
            </section>

            {/* ── 8 ── */}
            <section className="privacy-section">
                <h2>8. Children's Privacy</h2>
                <p>
                    Last Digit Lottery is not directed at children under the age of 13 (or
                    the applicable minimum age in your country). We do not knowingly
                    collect personal information from children. If you are a parent or
                    guardian and believe your child has provided personal information to
                    us, please contact us immediately and we will take steps to remove that
                    information and terminate the relevant account if applicable.
                </p>
                <p>
                    Please note: lottery results are displayed for informational purposes
                    only. The app does not facilitate gambling, ticket purchases, or any
                    financial transactions.
                </p>
            </section>

            {/* ── 9 ── */}
            <section className="privacy-section">
                <h2>9. Security</h2>
                <p>
                    We take reasonable technical and organisational measures to protect the
                    information that passes through our servers. All data between the app
                    and our backend is transmitted over HTTPS (TLS-encrypted). Because we
                    store no personal data, the risk of a data breach affecting you is
                    minimal. That said, no method of transmission over the internet is
                    100% secure, and we cannot guarantee absolute security.
                </p>
            </section>

            {/* ── 10 ── */}
            <section className="privacy-section">
                <h2>10. Third-Party Links and Services</h2>
                <p>
                    The app may display links or allow sharing via standard Android
                    intents. When you leave the app and open an external link, you are
                    subject to the privacy policy of that destination. We are not
                    responsible for the content or privacy practices of external sites or
                    services.
                </p>
                <p>
                    The only third-party SDK integrated into the app is{' '}
                    <strong>Google AdMob</strong>. No other analytics, crash-reporting,
                    social-login, or advertising SDK is embedded.
                </p>
            </section>

            {/* ── 11 ── */}
            <section className="privacy-section">
                <h2>11. Changes to This Privacy Policy</h2>
                <p>
                    We may update this Privacy Policy from time to time — for example, if
                    we add new features or if laws change. When we do, we will update the
                    "Last updated" date at the top of this page. We encourage you to
                    review this page periodically. Continued use of the app after a policy
                    change constitutes your acceptance of the revised policy.
                </p>
            </section>

            {/* ── 12 ── */}
            <section className="privacy-section">
                <h2>12. Contact Us</h2>
                <p>
                    If you have any questions, concerns, or requests regarding this Privacy
                    Policy or the way we handle data, please reach out to us:
                </p>
                <p>
                    <strong>Email:</strong>{' '}
                    <a href="mailto:support@lastdigit.com" className="privacy-link">
                        support@lastdigit.com
                    </a>
                </p>
                <p>
                    We aim to respond to all enquiries within 5 business days.
                </p>
            </section>

            <div className="privacy-footer-note">
                <p>
                    This policy applies solely to the <strong>Last Digit Lottery</strong>{' '}
                    Android application. It does not apply to other websites or services
                    that may link to or be linked from this app.
                </p>
            </div>
        </main>
    )
}
