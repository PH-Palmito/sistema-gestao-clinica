import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { AcaoAdministrativa, LogAdministrativoResponse, Pagina } from '../../core/api/modelos';
import { formatarCpf, formatarDataHora, ROTULO_ACAO, ROTULO_ENTIDADE } from '../../core/formatacao';
import { CabecalhoPagina, EstadoVazio } from '../../shared/ui';

type FiltroAplicado = {
  inicio: string;
  fim: string;
  acao: AcaoAdministrativa | '';
  entidade: string;
  cpfUsuario: string;
};

const hoje = new Date().toLocaleDateString('en-CA');
const trintaDiasAtras = new Date(Date.now() - 29 * 86_400_000).toLocaleDateString('en-CA');

@Component({
  selector: 'app-logs',
  imports: [CabecalhoPagina, EstadoVazio],
  templateUrl: './logs.html',
})
export class Logs {
  protected readonly acoes: AcaoAdministrativa[] = [
    'CRIACAO',
    'ATUALIZACAO',
    'INATIVACAO',
    'REATIVACAO',
  ];
  protected readonly entidades = [
    'CLINICA',
    'SETOR',
    'CONVENIO',
    'USUARIO',
    'PACIENTE',
    'PRONTUARIO',
  ];
  protected inicio = trintaDiasAtras;
  protected fim = hoje;
  protected acao: AcaoAdministrativa | '' = '';
  protected entidade = '';
  protected cpfUsuario = '';
  protected readonly pagina = signal(0);
  private readonly filtro = signal<FiltroAplicado>({
    inicio: trintaDiasAtras,
    fim: hoje,
    acao: '',
    entidade: '',
    cpfUsuario: '',
  });
  protected readonly logs = httpResource<Pagina<LogAdministrativoResponse>>(() => {
    const filtro = this.filtro();
    const params: Record<string, string | number> = { page: this.pagina(), size: 20 };
    if (filtro.inicio) params['inicio'] = filtro.inicio;
    if (filtro.fim) params['fim'] = filtro.fim;
    if (filtro.acao) params['acao'] = filtro.acao;
    if (filtro.entidade) params['entidade'] = filtro.entidade;
    if (filtro.cpfUsuario) params['cpfUsuario'] = filtro.cpfUsuario.replace(/\D/g, '');
    return { url: '/api/admin/logs', params };
  });
  protected readonly erro = computed(() => {
    const erro = this.logs.error();
    return erro ? lerErro(erro).mensagem : null;
  });
  protected readonly formatarDataHora = formatarDataHora;
  protected readonly formatarCpf = formatarCpf;
  protected readonly rotuloAcao = ROTULO_ACAO;
  protected readonly rotuloEntidade = ROTULO_ENTIDADE;

  protected aplicar() {
    this.pagina.set(0);
    this.filtro.set({
      inicio: this.inicio,
      fim: this.fim,
      acao: this.acao,
      entidade: this.entidade.trim().toUpperCase(),
      cpfUsuario: this.cpfUsuario,
    });
  }
  protected limpar() {
    this.inicio = trintaDiasAtras;
    this.fim = hoje;
    this.acao = '';
    this.entidade = '';
    this.cpfUsuario = '';
    this.aplicar();
  }
  protected mudarPagina(delta: number) {
    const destino = this.pagina() + delta;
    const total = this.logs.hasValue() ? this.logs.value().page.totalPages : 0;
    if (destino >= 0 && destino < total) this.pagina.set(destino);
  }
}
