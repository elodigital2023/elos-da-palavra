import { useEffect, useState } from 'react';
import { canPrompt, isIOS, isStandalone, onInstallChange, promptInstall } from '../lib/install';
import { useApp } from '../state';

export function InstallButton() {
  const { track } = useApp();
  const [, force] = useState(0);
  const [help, setHelp] = useState(false);
  useEffect(() => onInstallChange(() => force((n) => n + 1)), []);
  if (isStandalone()) return null;

  const click = async () => {
    track('instalar_clicado');
    const r = await promptInstall();
    if (r === 'indisponivel') setHelp((h) => !h);
  };

  return (
    <>
      <button type="button" className="btn" onClick={click} aria-expanded={!canPrompt() ? help : undefined}>
        Instalar no celular
      </button>
      {help && (
        <div className="install-help" role="note">
          {isIOS()
            ? <p>No iPhone, abra o site no Safari, toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</p>
            : <p>No Android, abra o site no Chrome e toque em <b>Instalar app</b> (ou no menu ⋮, <b>Adicionar à tela inicial</b>). No iPhone, use o Safari: <b>Compartilhar</b> e <b>Adicionar à Tela de Início</b>.</p>}
          <p className="muted">O app instalado abre como um aplicativo e guarda os capítulos que você já leu para usar sem internet. É grátis e não pede cadastro.</p>
        </div>
      )}
    </>
  );
}
