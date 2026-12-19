import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { SetorResponse } from '../../core/api/modelos';
import { formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { FormSetor } from './form-setor';
import { SetoresApi, URL_SETORES } from './setores-api';

type Filtro = 'todas' | 'ativas' | 'inativas';

@Component({
  selector: 'app-setores',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Gaveta, Icone, FormSetor],
  templateUrl: './setores.html',
})
export class Setores {
  private readonly api = inject(SetoresApi);
  private readonly toaster = inject(Toaster);

  protected readonly filtros: { valor: Filtro; rotulo: string }[] = [
    { valor: 'todas', rotulo: 'Todas' },
    { valor: 'ativas', rotulo: 'Ativas' },
    { valor: 'inativas', rotulo: 'Inativas' },
  ];
  protected readonly filtro = signal<Filtro>('todas');
  protected readonly busca = signal('');

  protected readonly lista = httpResource<SetorResponse[]>(() => {
    const filtro = this.filtro();
    const params: Record<string, boolean> = filtro === 'todas' ? {} : { ativo: filtro === 'ativas' };
    return { url: URL_SETORES, params };
  });

  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });

  protected readonly setores = computed(() => {
    const todos = this.lista.hasValue() ? this.lista.value() : [];
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return todos;
    return todos.filter(
      (setor) =>
        setor.nomeSetor.toLowerCase().includes(termo) ||
        setor.razaoSocialClinica.toLowerCase().includes(termo),
    );
  });

  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<SetorResponse | null>(null);
  protected readonly versao = signal(0);
  protected readonly confirmando = signal<SetorResponse | null>(null);
  protected readonly confirmacaoAberta = signal(false);
  protected readonly alterandoStatus = signal(false);
  protected readonly formatarData = formatarData;

  protected abrirForm(setor: SetorResponse | null) {
    this.emEdicao.set(setor);
    this.versao.update((v) => v + 1);
    this.formAberto.set(true);
  }

  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }

  protected pedirConfirmacao(setor: SetorResponse) {
    this.confirmando.set(setor);
    this.confirmacaoAberta.set(true);
  }

  protected async confirmarStatus() {
    const setor = this.confirmando();
    if (!setor) return;
    this.alterandoStatus.set(true);
    try {
      if (setor.statusSetor) {
        await this.api.inativar(setor.idSetor);
        this.toaster.sucesso(`${setor.nomeSetor} foi inativado`);
      } else {
        await this.api.reativar(setor.idSetor);
        this.toaster.sucesso(`${setor.nomeSetor} foi reativado`);
      }
      this.confirmacaoAberta.set(false);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.alterandoStatus.set(false);
    }
  }
}
