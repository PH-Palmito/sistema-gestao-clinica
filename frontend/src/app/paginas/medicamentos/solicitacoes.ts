import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { CabecalhoPagina } from '../../shared/ui';
import { AtendimentoResponse, MedicamentoResponse, SolicitacaoMedicacaoResponse } from '../../core/api/modelos';
import { lerErro } from '../../core/api/erros';
import { SolicitacoesMedicamentosApi } from './solicitacoes-api';
import { Toaster } from '../../core/toast';
@Component({selector:'app-solicitacoes-medicamentos', imports: [CabecalhoPagina], changeDetection:ChangeDetectionStrategy.OnPush, templateUrl:'./solicitacoes.html'})
export class SolicitacoesMedicamentos {
 private readonly api=inject(SolicitacoesMedicamentosApi); private readonly toaster=inject(Toaster);
 protected readonly busca=signal(''); protected readonly medicamento=signal<number|null>(null); protected readonly atendimento=signal<number|null>(null); protected readonly quantidade=signal(1); protected readonly justificativa=signal(''); protected readonly salvando=signal(false);
 protected readonly lista=httpResource<SolicitacaoMedicacaoResponse[]>(()=>'/api/solicitacoes-medicamentos');
 protected readonly medicamentos=httpResource<MedicamentoResponse[]>(()=>({url:'/api/medicamentos',params:{ativo:true}}));
 protected readonly atendimentos=httpResource<AtendimentoResponse[]>(()=>'/api/atendimentos');
 protected readonly itens=computed(()=>{const q=this.busca().toLowerCase(); return (this.lista.value()??[]).filter(x=>`${x.nomeMedicamento} ${x.status} ${x.justificativaMedicamento}`.toLowerCase().includes(q));});
 protected erro(valor: unknown){return lerErro(valor).mensagem;}
 protected async criar(){const id=this.medicamento();const qtd=this.quantidade();const motivo=this.justificativa().trim();if(!id||qtd<1||!motivo){this.toaster.erro('Informe medicamento, quantidade e justificativa');return;}this.salvando.set(true);try{await this.api.criar({idMedicamento:id,idAtendimento:this.atendimento()??undefined,quantidadeMedicamento:qtd,justificativaMedicamento:motivo});this.toaster.sucesso('Solicitação criada');this.medicamento.set(null);this.atendimento.set(null);this.quantidade.set(1);this.justificativa.set('');this.lista.reload();}catch(e){this.toaster.erro(lerErro(e).mensagem);}finally{this.salvando.set(false);}}
 protected async atualizar(s:SolicitacaoMedicacaoResponse, acao:'aprovar'|'rejeitar'){try{await this.api[acao](s.idSolicitacaoMedicacao);this.toaster.sucesso(acao==='aprovar'?'Solicitação aprovada e estoque atualizado':'Solicitação rejeitada');this.lista.reload();}catch(e){this.toaster.erro(lerErro(e).mensagem);}}
}
