import { Service, signal } from '@angular/core';

export type TipoToast = 'sucesso' | 'erro' | 'aviso';

export interface Toast {
  id: number;
  tipo: TipoToast;
  texto: string;
}

/** Notificações rápidas no canto da tela. Ex.: inject(Toaster).sucesso('Clínica cadastrada') */
@Service()
export class Toaster {
  private proximoId = 0;
  private readonly lista = signal<Toast[]>([]);
  readonly toasts = this.lista.asReadonly();

  sucesso(texto: string) {
    this.mostrar('sucesso', texto);
  }

  erro(texto: string) {
    this.mostrar('erro', texto, 6000);
  }

  aviso(texto: string) {
    this.mostrar('aviso', texto, 8000);
  }

  fechar(id: number) {
    this.lista.update((lista) => lista.filter((t) => t.id !== id));
  }

  private mostrar(tipo: TipoToast, texto: string, duracao = 4000) {
    const id = ++this.proximoId;
    this.lista.update((lista) => [...lista, { id, tipo, texto }]);
    setTimeout(() => this.fechar(id), duracao);
  }
}
