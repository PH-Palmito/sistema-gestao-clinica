import { httpResource } from '@angular/common/http';
import { Component, OnInit, computed, effect, inject, input, output, signal } from '@angular/core';
import { FieldTree, form, submit } from '@angular/forms/signals';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse, PerfilNome, SetorResponse, UsuarioResponse } from '../../core/api/modelos';
import { UsuariosApi } from '../../core/api/usuarios-api';
import { formatarCpf } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { CampoSelecao, Opcao } from '../../shared/campo-selecao';
import { Icone } from '../../shared/icone';
import { CONSELHOS, PERFIS, UsuarioModelo, paraAtualizacao, paraCadastro, schemaUsuario, valoresIniciais } from './usuario-form';

@Component({
  selector: 'app-form-usuario',
  imports: [Campo, CampoSelecao, Icone],
  templateUrl: './form-usuario.html',
})
export class FormUsuario implements OnInit {
  private readonly api = inject(UsuariosApi);
  private readonly toaster = inject(Toaster);

  /** null = cadastro novo. O componente é recriado a cada abertura (ver usuarios.html). */
  readonly usuario = input<UsuarioResponse | null>(null);
  readonly salvo = output<UsuarioResponse>();
  readonly cancelado = output<void>();

  protected readonly ehEdicao = computed(() => this.usuario() !== null);
  protected readonly modelo = signal<UsuarioModelo>(valoresIniciais(null));
  protected readonly f = form(this.modelo, schemaUsuario(() => this.ehEdicao()));
  protected readonly salvando = signal(false);

  protected readonly perfisOpcoes = PERFIS;
  protected readonly conselhos: Opcao[] = CONSELHOS.map((c) => ({ valor: c, rotulo: c }));
  protected readonly formatarCpf = formatarCpf;

  private readonly clinicas = httpResource<ClinicaResponse[]>(() => ({ url: '/api/admin/clinicas', params: { ativo: true } }));
  private readonly setores = httpResource<SetorResponse[]>(() => ({ url: '/api/admin/setores', params: { ativo: true } }));

  protected readonly opcoesClinica = computed<Opcao[]>(() =>
    (this.clinicas.hasValue() ? this.clinicas.value() : []).map((c) => ({ valor: c.idClinica, rotulo: c.razaoSocial })),
  );
  /** Só os setores da clínica escolhida. */
  protected readonly opcoesSetor = computed<Opcao[]>(() => {
    const idClinica = Number(this.modelo().idClinica);
    return (this.setores.hasValue() ? this.setores.value() : [])
      .filter((s) => s.idClinica === idClinica)
      .map((s) => ({ valor: s.idSetor, rotulo: s.nomeSetor }));
  });
  protected readonly colaborador = computed(() => this.modelo().perfis.includes('COLABORADOR'));
  protected readonly erroPerfis = computed(() =>
    this.f.perfis().touched() ? (this.f.perfis().errors()[0]?.message ?? null) : null,
  );

  constructor() {
    // Ao trocar de clínica, limpa o setor se ele não pertencer à nova clínica.
    effect(() => {
      const idSetor = this.modelo().idSetor;
      if (idSetor && this.setores.hasValue() && !this.opcoesSetor().some((o) => String(o.valor) === idSetor)) {
        this.modelo.update((m) => ({ ...m, idSetor: '' }));
      }
    });
  }

  ngOnInit() {
    this.modelo.set(valoresIniciais(this.usuario()));
  }

  /** O perfil COLABORADOR não pode ser adicionado nem removido depois do cadastro (regra do back). */
  protected perfilTravado(perfil: PerfilNome): boolean {
    return perfil === 'COLABORADOR' && this.ehEdicao();
  }

  protected alternarPerfil(perfil: PerfilNome, marcado: boolean) {
    if (this.perfilTravado(perfil)) return;
    this.modelo.update((m) => ({
      ...m,
      perfis: marcado ? [...m.perfis, perfil] : m.perfis.filter((p) => p !== perfil),
    }));
    this.f.perfis().markAsTouched();
  }

  protected async salvar(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);

    await submit(this.f, async () => {
      const usuario = this.usuario();
      try {
        const salvo = usuario
          ? await this.api.atualizar(usuario.idUsuario, paraAtualizacao(this.modelo()))
          : await this.api.criar(paraCadastro(this.modelo()));
        this.toaster.sucesso(usuario ? 'Usuário atualizado' : 'Usuário cadastrado');
        this.salvo.emit(salvo);
        return null;
      } catch (e) {
        const erro = lerErro(e);
        this.toaster.erro(erro.mensagem);
        // Erros de validação do back chegam por campo ("colaborador.numeroConselho" vira numeroConselho).
        const campos = this.f as unknown as Record<string, FieldTree<unknown>>;
        return Object.entries(erro.campos)
          .map(([campo, message]) => [campo.replace(/^colaborador\./, ''), message] as const)
          .filter(([campo]) => campo in this.modelo())
          .map(([campo, message]) => ({ fieldTree: campos[campo], kind: 'servidor', message }));
      }
    });

    this.salvando.set(false);
  }
}
