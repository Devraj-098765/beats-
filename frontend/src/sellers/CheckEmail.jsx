import AuthLayout from '../AuthLayout.jsx'

function SellerCheckEmail() {
  return (
    <AuthLayout title="Check Your Email" subtitle="We've sent a verification link to your email">
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <p>Please check your email and click the verification link to activate your seller account.</p>
        <p style={{ marginTop: '1rem', color: '#888' }}>Once verified, you can login to your seller dashboard.</p>
      </div>
      <div className="auth-switch">
        <a href="#/sellers/login">Back to Login</a>
      </div>
    </AuthLayout>
  )
}

export default SellerCheckEmail

