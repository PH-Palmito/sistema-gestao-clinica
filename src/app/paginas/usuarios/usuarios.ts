import { httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse, PerfilNome, UsuarioFiltro, UsuarioResponse } from '../../core/api/modelos';
import { URL_USUARIOS, UsuariosApi, paramsUsuarios } from '../../core/api/usuarios-api';
import { ROTULO_PERFIL, formatarCpf } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Gaveta } from '../../shared/gaveta';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina, EstadoVazio, StatusBadge } from '../../shared/ui';
import { EscalaColaborador } from './escala-colaborador';
import { FormUsuario } from './form-usuario';
import { PERFIS } from './usuario-form';

type Status = 'todos' | 'ativos' | 'inativos';

/** Gestão de usuários (só ADMINISTRADOR): cadastro, edição, perfis, senha, status e escala do colaborador. */
@Component({
  selector: 'app-usuarios',
  imports: [CabecalhoPagina, EstadoVazio, StatusBadge, Gaveta, Icone, FormUsuario, EscalaColaborador],
  templateUrl: './usuarios.html',
})
export class Usuarios {
  private readonly api = inject(UsuariosApi);
  private readonly toaster = inject(Toaster);

  // ---------- Filtros (enviados ao back: ativo, perfil, idClinica, busca) ----------
  protected readonly status = signal<Status>('ativos');
  protected readonly perfil = signal<PerfilNome | ''>('');
  protected readonly idClinica = signal('');
  protected readonly busca = signal('');
  private readonly buscaAplicada = signal('');
  private temporizadorBusca?: ReturnType<typeof setTimeout>;

  protected readonly statusOpcoes: { valor: Status; rotulo: string }[] = [
    { valor: 'ativos', rotulo: 'Ativos' },
    { valor: 'inativos', rotulo: 'Inativos' },
    { valor: 'todos', rotulo: 'Todos' },
  ];
  protected readonly perfis = PERFIS;
  protected readonly rotuloPerfil = ROTULO_PERFIL;
  protected readonly formatarCpf = formatarCpf;

  private readonly filtro = computed<UsuarioFiltro>(() => ({
    ativo: this.status() === 'todos' ? undefined : this.status() === 'ativos',
    perfil: this.perfil() || undefined,
    idClinica: this.idClinica() ? Number(this.idClinica()) : undefined,
    busca: this.buscaAplicada().trim() || undefined,
  }));

  protected readonly lista = httpResource<UsuarioResponse[]>(() => ({
    url: URL_USUARIOS,
    params: paramsUsuarios(this.filtro()),
  }));
  protected readonly clinicas = httpResource<ClinicaResponse[]>(() => '/api/admin/clinicas');

  protected readonly usuarios = computed(() => (this.lista.hasValue() ? this.lista.value() : []));
  protected readonly erro = computed(() => {
    const erro = this.lista.error();
    return erro ? lerErro(erro).mensagem : null;
  });
  protected readonly filtrando = computed(
    () => this.status() !== 'ativos' || !!this.perfil() || !!this.idClinica() || !!this.buscaAplicada().trim(),
  );

  // ---------- Gavetas ----------
  protected readonly formAberto = signal(false);
  protected readonly emEdicao = signal<UsuarioResponse | null>(null);
  protected readonly versao = signal(0); // recria o formulário limpo a cada abertura

  protected readonly escalaDe = signal<UsuarioResponse | null>(null);
  protected readonly escalaAberta = signal(false);

  protected readonly senhaDe = signal<UsuarioResponse | null>(null);
  protected readonly senhaAberta = signal(false);
  protected readonly novaSenha = signal('');
  protected readonly confirmacaoSenha = signal('');
  protected readonly erroSenha = signal<string | null>(null);

  protected readonly confirmando = signal<UsuarioResponse | null>(null);
  protected readonly confirmacaoAberta = signal(false);
  protected readonly ocupado = signal(false);

  protected buscar(texto: string) {
    this.busca.set(texto);
    clearTimeout(this.temporizadorBusca);
    this.temporizadorBusca = setTimeout(() => this.buscaAplicada.set(texto), 350);
  }

  protected limparFiltros() {
    this.status.set('ativos');
    this.perfil.set('');
    this.idClinica.set('');
    this.busca.set('');
    this.buscaAplicada.set('');
  }

  protected ehColaborador(u: UsuarioResponse) {
    return u.perfis.includes('COLABORADOR');
  }

  protected lotacao(u: UsuarioResponse) {
    return [u.razaoSocialClinica, u.nomeSetor].filter(Boolean).join(', ');
  }

  protected abrirForm(usuario: UsuarioResponse | null) {
    this.emEdicao.set(usuario);
    this.versao.update((v) => v + 1);
    this.formAberto.set(true);
  }

  protected aoSalvar() {
    this.formAberto.set(false);
    this.lista.reload();
  }

  protected abrirEscala(usuario: UsuarioResponse) {
    this.escalaDe.set(usuario);
    this.escalaAberta.set(true);
  }

  protected abrirSenha(usuario: UsuarioResponse) {
    this.senhaDe.set(usuario);
    this.novaSenha.set('');
    this.confirmacaoSenha.set('');
    this.erroSenha.set(null);
    this.senhaAberta.set(true);
  }

  protected async redefinirSenha(evento: Event) {
    evento.preventDefault();
    const usuario = this.senhaDe();
    if (!usuario) return;
    if (this.novaSenha().length < 8) return this.erroSenha.set('A nova senha precisa ter pelo menos 8 caracteres.');
    if (this.novaSenha() !== this.confirmacaoSenha()) return this.erroSenha.set('As senhas não são iguais.');

    this.ocupado.set(true);
    try {
      await this.api.redefinirSenha(usuario.idUsuario, { novaSenha: this.novaSenha() });
      this.toaster.sucesso(`Senha de ${usuario.nomeUsuario} redefinida`);
      this.senhaAberta.set(false);
    } catch (e) {
      const erro = lerErro(e);
      this.erroSenha.set(erro.campos['novaSenha'] ?? erro.mensagem);
    } finally {
      this.ocupado.set(false);
    }
  }

  protected pedirConfirmacao(usuario: UsuarioResponse) {
    this.confirmando.set(usuario);
    this.confirmacaoAberta.set(true);
  }

  protected async confirmarStatus() {
    const usuario = this.confirmando();
    if (!usuario) return;
    this.ocupado.set(true);
    try {
      if (usuario.statusUsuario) {
        await this.api.inativar(usuario.idUsuario);
        this.toaster.sucesso(`${usuario.nomeUsuario} foi inativado`);
      } else {
        await this.api.reativar(usuario.idUsuario);
        this.toaster.sucesso(`${usuario.nomeUsuario} foi reativado`);
      }
      this.confirmacaoAberta.set(false);
      this.lista.reload();
    } catch (e) {
      this.toaster.erro(lerErro(e).mensagem);
    } finally {
      this.ocupado.set(false);
    }
  }
}
