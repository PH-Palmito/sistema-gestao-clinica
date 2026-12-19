import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse } from '../../core/api/modelos';
import { formatarCnpj, formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { ClinicasApi, URL_CLINICAS } from './clinicas-api';
import { FormClinica } from './form-clinica';

type Filtro = 'todas' | 'ativas' | 'inativas';

@Component({
  selector: 'app-clinicas',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Gaveta, Icone, FormClinica],
  templateUrl: './clinicas.html',
})
export class Clinicas {
  private readonly api = inject(ClinicasApi);
  private readonly toaster = inject(Toaster);

  protected readonly filtros: { valor: Filtro; rotulo: string }[] = [
    { valor: 'todas', rotulo: 'Todas' },
    { valor: 'ativas', rotulo: 'Ativas' },
    { valor: 'inativas', rotulo: 'Inativas' },
  ];
  protected readonly filtro = signal<Filtro>('todas');
  protected readonly busca = signal('');

  // Recarrega sozinho quando o filtro muda (GET /api/admin/clinicas?ativo=...).
  protected readonly lista = httpResource<ClinicaResponse[]>(() => {
    const filtro = this.filtro();
    const params: Record<string, boolean> = filtro === 'todas' ? {} : { ativo: filtro === 'ativas' };
    return { url: URL_CLINICAS, params };
  });

  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });

  protected readonly clinicas = computed(() => {
    const todas = this.lista.hasValue() ? this.lista.value() : [];
    const termo = this.busca().trim().toLowerCase();
    if (!termo) return todas;
    const digitos = termo.replace(/\D/g, '');

    return todas.filter(
      (c) =>
        c.razaoSocial.toLowerCase().includes(termo) ||
        (c.nomeFantasia ?? '').toLowerCase().includes(termo) ||
        (digitos !== '' && c.cnpj.includes(digitos)) ||
        (c.cidadeClinica ?? '').toLowerCase().includes(termo),
    );
  });

  // Formulário na gaveta. "versao" muda a cada abertura para recriar o formulário limpo.
  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<ClinicaResponse | null>(null);
  protected readonly versao = signal(0);

  // Confirmação de inativar/reativar.
  protected readonly confirmando = signal<ClinicaResponse | null>(null);
  protected readonly confirmacaoAberta = signal(false);
  protected readonly alterandoStatus = signal(false);
  protected readonly motivoInativacao = signal('');

  protected readonly formatarCnpj = formatarCnpj;
  protected readonly formatarData = formatarData;

  protected abrirForm(clinica: ClinicaResponse | null) {
    this.emEdicao.set(clinica);
    this.versao.update((v) => v + 1);
    this.formAberto.set(true);
  }

  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }

  protected pedirConfirmacao(clinica: ClinicaResponse) {
    this.confirmando.set(clinica);
    this.motivoInativacao.set('');
    this.confirmacaoAberta.set(true);
  }

  protected async confirmarStatus() {
    const clinica = this.confirmando();
    if (!clinica) return;

    if (clinica.statusClinica && !this.motivoInativacao().trim()) {
      this.toaster.erro('Informe o motivo da inativação');
      return;
    }

    this.alterandoStatus.set(true);

    try {
      if (clinica.statusClinica) {
        await this.api.inativar(
          clinica.idClinica,
          this.motivoInativacao().trim(),
        );

        this.toaster.sucesso(`${clinica.razaoSocial} foi inativada`);
      } else {
        await this.api.reativar(clinica.idClinica);
        this.toaster.sucesso(`${clinica.razaoSocial} foi reativada`);
      }

      this.confirmacaoAberta.set(false);
      this.motivoInativacao.set('');
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.alterandoStatus.set(false);
    }
  }

  protected cidadeUf(c: ClinicaResponse): string {
    return [c.cidadeClinica, c.estadoClinica].filter(Boolean).join('/');
  }
}