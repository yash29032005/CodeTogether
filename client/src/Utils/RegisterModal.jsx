import AuthModal from "./AuthModal";

export default function RegisterModal({ registermodal, setRegistermodal, openLogin, returnTo }) {
  return (
    <AuthModal
      open={registermodal}
      mode="register"
      setMode={(mode) => {
        if (mode === "login") openLogin?.();
      }}
      onClose={() => setRegistermodal(false)}
      returnTo={returnTo}
    />
  );
}
