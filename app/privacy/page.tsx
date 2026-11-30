// Public privacy policy page (no login). Needed so the Google OAuth consent
// screen for the Recharge Zone walk-in check-in can be published — Google
// requires a privacy policy URL on the app's own domain.
export const metadata = { title: 'Privacy Policy | Flourishing Hub' };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#0b0f19] text-white/80 px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-6 text-sm leading-relaxed">
        <h1 className="text-2xl font-bold text-white">Privacy Policy — Flourishing Hub</h1>
        <p className="text-white/50">Last updated: 30 November 2026</p>

        <p>
          Flourishing Hub is the workshop and attendance platform of the Student Wellness Centre,
          IIT Bombay. This page explains what information we collect and how we use it.
        </p>

        <h2 className="text-lg font-semibold text-white">What we collect</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Account details you give us when you sign up: name, email address, roll number, department, programme and year of study.</li>
          <li>Workshop activity: registrations, check-ins, attendance, quiz scores, feedback and ratings.</li>
          <li>
            Sign in with Google (used only for quick event check-ins such as the Recharge Zone): your
            email address and name from your Google account. We do not receive your Google password
            and we do not access any other Google data.
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-white">How we use it</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>To run workshops, record attendance and show your results.</li>
          <li>To count visitors and prepare attendance reports for the Student Wellness Centre.</li>
          <li>To send you workshop reminders and updates.</li>
        </ul>

        <h2 className="text-lg font-semibold text-white">Sharing</h2>
        <p>
          We do not sell your information. It is used only by the Student Wellness Centre, IIT Bombay
          and the workshop facilitators for the purposes above.
        </p>

        <h2 className="text-lg font-semibold text-white">Storage and retention</h2>
        <p>
          Data is stored on secure cloud servers and kept only as long as needed for academic and
          wellness-programme records.
        </p>

        <h2 className="text-lg font-semibold text-white">Contact</h2>
        <p>
          For any question about your data, or to ask for it to be corrected or removed, contact the
          Student Wellness Centre, IIT Bombay.
        </p>
      </div>
    </main>
  );
}
