import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('Erro na tela', e); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page">
        <h1>Algo deu errado nesta tela</h1>
        <p>Seus favoritos e seu progresso continuam guardados.</p>
        <a className="btn primary" href="#inicio" onClick={() => this.setState({ failed: false })}>Voltar ao início</a>
      </div>
    );
  }
}
