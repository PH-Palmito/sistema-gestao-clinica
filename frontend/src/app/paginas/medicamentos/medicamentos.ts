import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { MedicamentoResponse } from '../../core/api/modelos';
import { formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { Icone } from '../../shared/icone';
import { Gaveta } from '../../shared/gaveta';
import { MedicamentosApi, URL_MEDICAMENTOS } from './medicamentos-api';

@Component({
  selector: 'app-medicamentos',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Icone, Gaveta],
  templateUrl: './medicamentos.html',
})
export class Medicamentos {
  private readonly api = inject(MedicamentosApi);
  private readonly toaster = inject(Toaster);
  protected readonly filtro = signal<'todas' | 'ativas' | 'inativas'>('ativas');
  protected readonly busca = signal('');
  protected readonly lista = httpResource<MedicamentoResponse[]>(() => {
    const f = this.filtro();
    return f === 'todas'
      ? { url: URL_MEDICAMENTOS }
      : { url: URL_MEDICAMENTOS, params: { ativo: f === 'ativas' } };
  });
  protected readonly medicamentos = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    const lista = this.lista.hasValue() ? this.lista.value() : [];
    return termo
      ? lista.filter((m) =>
          `${m.nomeMedicamento} ${m.fabricanteMedicamento} ${m.dosagemMedicamento}`
            .toLowerCase()
            .includes(termo),
        )
      : lista;
  });
  protected readonly erro = computed(() =>
    this.lista.error() ? lerErro(this.lista.error()).mensagem : null,
  );
  protected readonly formAberto = signal(false);
  protected readonly estoqueAberto = signal<MedicamentoResponse | null>(null);
  protected readonly modoMovimento = signal<'ENTRADA' | 'SAIDA'>('ENTRADA');
  protected readonly quantidade = signal(1);
  protected readonly observacao = signal('');
  protected readonly nome = signal('');
  protected readonly dosagem = signal('');
  protected readonly fabricante = signal('');
  protected readonly validade = signal('');
  protected readonly estoque = signal(0);
  protected readonly salvando = signal(false);
  protected readonly formatarData = formatarData;

  protected abrirNovo() {
    this.nome.set('');
    this.dosagem.set('');
    this.fabricante.set('');
    this.validade.set('');
    this.estoque.set(0);
    this.formAberto.set(true);
  }
  protected async salvar() {
    if (this.salvando()) return;
    this.salvando.set(true);
    try {
      await this.api.criar({
        nomeMedicamento: this.nome().trim(),
        dosagemMedicamento: this.dosagem().trim(),
        fabricanteMedicamento: this.fabricante().trim(),
        validadeMedicamento: this.validade(),
        estoqueMedicamento: this.estoque(),
      });
      this.toaster.sucesso('Medicamento cadastrado');
      this.formAberto.set(false);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected abrirEstoque(m: MedicamentoResponse) {
    this.estoqueAberto.set(m);
    this.modoMovimento.set('ENTRADA');
    this.quantidade.set(1);
    this.observacao.set('');
  }
  protected async movimentar() {
    const m = this.estoqueAberto();
    if (!m || this.salvando()) return;
    this.salvando.set(true);
    try {
      await this.api.movimentar(
        m.idMedicamento,
        this.modoMovimento(),
        this.quantidade(),
        this.observacao(),
      );
      this.toaster.sucesso('Estoque atualizado');
      this.estoqueAberto.set(null);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.salvando.set(false);
    }
  }
  protected async alterarStatus(m: MedicamentoResponse) {
    try {
      m.statusMedicamento
        ? await this.api.inativar(m.idMedicamento)
        : await this.api.reativar(m.idMedicamento);
      this.toaster.sucesso(m.statusMedicamento ? 'Medicamento inativado' : 'Medicamento reativado');
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    }
  }
}
