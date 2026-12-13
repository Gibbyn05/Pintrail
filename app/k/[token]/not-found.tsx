export default function NotFound() {
  return (
    <main className="center">
      <div className="auth stack" style={{ textAlign: "center", alignItems: "center" }}>
        <h1>Fant ikke prosjektet</h1>
        <p className="muted">Lenken er feil, eller prosjektet er avsluttet. Spør den som sendte deg lenken om en ny.</p>
        <p className="muted small">We couldn&apos;t find this project. Ask the person who sent you the link for a new one.</p>
      </div>
    </main>
  );
}
