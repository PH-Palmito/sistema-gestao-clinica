import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { CabecalhoPagina } from '../../shared/ui';
import { SolicitacaoMedicacaoResponse } from '../../core/api/modelos';
import { lerErro } from '../../core/api/erros';
import { SolicitacoesMedicamentosApi } from './solicitacoes-api';
import { Toaster } from '../../core/toast';
@Component({selector:'app-solicitacoes-medicamentos', imports: [CabecalhoPagina], changeDetection:ChangeDetectionStrategy.OnPush, templateUrl:'./solicitacoes.html'})
export class SolicitacoesMedicamentos { private readonly api=inject(SolicitacoesMedicamentosApi); private readonly toaster=inject(Toaster); protected readonly busca=signal(''); protected readonly lista=httpResource<SolicitacaoMedicacaoResponse[]>(()=>'/api/solicitacoes-medicamentos'); protected readonly itens=computed(()=>{const q=this.busca().toLowerCase(); return (this.lista.value()??[]).filter(x=>`${x.nomeMedicamento} ${x.status} ${x.justificativaMedicamento}`.toLowerCase().includes(q));}); protected erro(valor: unknown){return lerErro(valor).mensagem;} protected async atualizar(s:SolicitacaoMedicacaoResponse, acao:'aprovar'|'rejeitar'){try{await this.api[acao](s.idSolicitacaoMedicacao);this.toaster.sucesso(acao==='aprovar'?'Solicitação aprovada e estoque atualizado':'Solicitação rejeitada');this.lista.reload();}catch{this.toaster.erro('Não foi possível processar a solicitação');}} }
