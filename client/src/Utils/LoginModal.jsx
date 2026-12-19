import AuthModal from "./AuthModal";

export default function LoginModal({ loginmodal, setLoginmodal, openRegister, returnTo }) {
  return (
    <AuthModal
      open={loginmodal}
      mode="login"
      setMode={(mode) => {
        if (mode === "register") openRegister?.();
      }}
      onClose={() => setLoginmodal(false)}
      returnTo={returnTo}
    />
  );
}
