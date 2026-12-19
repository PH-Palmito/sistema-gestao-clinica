import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { form, minLength, required, submit, validate } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import { AlterarSenhaRequest } from '../../core/api/modelos';
import { Sessao } from '../../core/auth/sessao';
import { ROTULO_PERFIL, formatarCpf, formatarData } from '../../core/formatacao';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { CabecalhoPagina } from '../../shared/ui';

interface Linha {
  rotulo: string;
  valor: string;
}

/** Tela disponível para QUALQUER perfil: dados do próprio usuário e troca de senha. */
@Component({
  selector: 'app-meus-dados',
  imports: [CabecalhoPagina, Campo, Icone],
  templateUrl: './meus-dados.html',
})
export class MeusDados {
  private readonly http = inject(HttpClient);
  private readonly sessao = inject(Sessao);
  private readonly toaster = inject(Toaster);

  protected readonly usuario = this.sessao.usuario;
  protected readonly perfis = computed(() => this.sessao.perfis().map((p) => ROTULO_PERFIL[p] ?? p));

  protected readonly dados = computed<Linha[]>(() => {
    const u = this.usuario();
    if (!u) return [{ rotulo: 'CPF', valor: formatarCpf(this.sessao.dados()?.cpf) }];
    const linhas: Linha[] = [
      { rotulo: 'Nome', valor: u.nomeUsuario },
      { rotulo: 'CPF', valor: formatarCpf(u.cpfUsuario) },
      { rotulo: 'E-mail', valor: u.emailUsuario ?? '' },
      { rotulo: 'Telefone', valor: u.telefoneUsuario ?? '' },
      { rotulo: 'Função', valor: u.funcaoUsuario ?? '' },
      { rotulo: 'Clínica', valor: u.razaoSocialClinica ?? '' },
      { rotulo: 'Setor', valor: u.nomeSetor ?? '' },
      { rotulo: 'Cadastrado em', valor: formatarData(u.dataCadastroUsuario) },
    ];
    if (u.colaborador) {
      const c = u.colaborador;
      linhas.push(
        { rotulo: 'Conselho', valor: [c.tipoConselho, c.numeroConselho].filter(Boolean).join(' ') },
        { rotulo: 'Especialidade', valor: c.especialidade ?? '' },
        { rotulo: 'Carga horária semanal', valor: c.cargaHorariaSemanal ? `${c.cargaHorariaSemanal} horas` : '' },
      );
    }
    return linhas.filter((l) => l.valor);
  });

  // ---------- Troca de senha ----------
  private readonly modelo = signal({ senhaAtual: '', novaSenha: '', confirmacao: '' });
  protected readonly senhaForm = form(this.modelo, (s) => {
    required(s.senhaAtual, { message: 'Informe a senha atual' });
    required(s.novaSenha, { message: 'Informe a nova senha' });
    minLength(s.novaSenha, 8, { message: 'A nova senha precisa ter pelo menos 8 caracteres' });
    required(s.confirmacao, { message: 'Repita a nova senha' });
    validate(s.confirmacao, ({ value, valueOf }) =>
      value() === valueOf(s.novaSenha) ? null : { kind: 'confirmacao', message: 'As senhas não são iguais' },
    );
  });
  protected readonly salvando = signal(false);

  protected async trocarSenha(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);

    await submit(this.senhaForm, async () => {
      const { senhaAtual, novaSenha } = this.modelo();
      const corpo: AlterarSenhaRequest = { senhaAtual, novaSenha };
      try {
        await firstValueFrom(this.http.patch<void>('/api/usuarios/me/senha', corpo));
        this.toaster.sucesso('Senha alterada');
        this.modelo.set({ senhaAtual: '', novaSenha: '', confirmacao: '' });
        this.senhaForm().reset();
        return null;
      } catch (e) {
        const erro = lerErro(e);
        // Erros de validação do back chegam por campo (ex.: senhaAtual incorreta).
        const porCampo = Object.entries(erro.campos).filter(([campo]) => campo === 'senhaAtual' || campo === 'novaSenha');
        if (porCampo.length) {
          return porCampo.map(([campo, message]) => ({
            fieldTree: campo === 'senhaAtual' ? this.senhaForm.senhaAtual : this.senhaForm.novaSenha,
            kind: 'servidor',
            message,
          }));
        }
        this.toaster.erro(erro.mensagem);
        return null;
      }
    });

    this.salvando.set(false);
  }
}
