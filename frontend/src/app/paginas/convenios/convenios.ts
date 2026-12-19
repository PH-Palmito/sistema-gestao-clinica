import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { ConvenioResponse } from '../../core/api/modelos';
import { formatarCnpj, formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { ConveniosApi, URL_CONVENIOS } from './convenios-api';
import { FormConvenio } from './form-convenio';

type Filtro = 'todas' | 'ativas' | 'inativas';

@Component({
  selector: 'app-convenios',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Gaveta, Icone, FormConvenio],
  templateUrl: './convenios.html',
})
export class Convenios {
  private readonly api = inject(ConveniosApi);
  private readonly toaster = inject(Toaster);

  protected readonly filtros: { valor: Filtro; rotulo: string }[] = [
    { valor: 'todas', rotulo: 'Todas' },
    { valor: 'ativas', rotulo: 'Ativas' },
    { valor: 'inativas', rotulo: 'Inativas' },
  ];
  protected readonly filtro = signal<Filtro>('todas');
  protected readonly busca = signal('');
  protected readonly lista = httpResource<ConvenioResponse[]>(() => {
    const filtro = this.filtro();
    const params: Record<string, boolean> = filtro === 'todas' ? {} : { ativo: filtro === 'ativas' };
    return { url: URL_CONVENIOS, params };
  });
  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });
  protected readonly convenios = computed(() => {
    const todos = this.lista.hasValue() ? this.lista.value() : [];
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return todos;
    const digitos = termo.replace(/\D/g, '');
    return todos.filter(
      (convenio) =>
        convenio.razaoSocialConvenio.toLowerCase().includes(termo) ||
        (convenio.nomeFantasiaConvenio ?? '').toLowerCase().includes(termo) ||
        convenio.registroAnsConvenio.includes(digitos) ||
        (digitos !== '' && convenio.cnpjConvenio.includes(digitos)),
    );
  });
  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<ConvenioResponse | null>(null);
  protected readonly versao = signal(0);
  protected readonly confirmando = signal<ConvenioResponse | null>(null);
  protected readonly confirmacaoAberta = signal(false);
  protected readonly alterandoStatus = signal(false);
  protected readonly formatarCnpj = formatarCnpj;
  protected readonly formatarData = formatarData;

  protected abrirForm(convenio: ConvenioResponse | null) {
    this.emEdicao.set(convenio);
    this.versao.update((v) => v + 1);
    this.formAberto.set(true);
  }
  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }
  protected pedirConfirmacao(convenio: ConvenioResponse) {
    this.confirmando.set(convenio);
    this.confirmacaoAberta.set(true);
  }
  protected async confirmarStatus() {
    const convenio = this.confirmando();
    if (!convenio) return;
    this.alterandoStatus.set(true);
    try {
      if (convenio.statusConvenio) {
        await this.api.inativar(convenio.idConvenio);
        this.toaster.sucesso(`${convenio.razaoSocialConvenio} foi inativado`);
      } else {
        await this.api.reativar(convenio.idConvenio);
        this.toaster.sucesso(`${convenio.razaoSocialConvenio} foi reativado`);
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
