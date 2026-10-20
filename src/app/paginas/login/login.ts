import { Component, computed, inject, input, signal } from '@angular/core';
import { form, required, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { lerErro } from '../../core/api/erros';
import { rotaInicial } from '../../core/auth/permissoes';
import { Sessao } from '../../core/auth/sessao';
import { formatarCpf, somenteDigitos } from '../../core/formatacao';
import { Campo } from '../../shared/campo';
import { Ecg } from '../../shared/ecg';
import { Icone } from '../../shared/icone';

@Component({
  selector: 'app-login',
  imports: [Campo, Ecg, Icone],
  templateUrl: './login.html',
})
export class Login {
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);

  /** ?expirou=1 na URL (vem do guard ou do interceptor). */
  readonly expirou = input<string>();
  protected readonly sessaoExpirou = computed(() => this.expirou() === '1');

  protected readonly erro = signal<string | null>(null);
  protected readonly entrando = signal(false);

  private readonly modelo = signal({ cpf: '', senha: '' });
  protected readonly loginForm = form(this.modelo, (c) => {
    required(c.cpf, { message: 'Informe o CPF' });
    validate(c.cpf, ({ value }) =>
      somenteDigitos(value()).length === 11 ? null : { kind: 'cpf', message: 'Informe os 11 dígitos do CPF' },
    );
    required(c.senha, { message: 'Informe a senha' });
  });

  /** Aplica a máscara 000.000.000-00 enquanto a pessoa digita. */
  protected mascararCpf() {
    const cpf = this.loginForm.cpf().value;
    const digitos = somenteDigitos(cpf()).slice(0, 11);
    const formatado = digitos.length === 11 ? formatarCpf(digitos) : digitos;
    if (formatado !== cpf()) cpf.set(formatado);
  }

  protected async entrar(evento: Event) {
    evento.preventDefault();
    this.erro.set(null);
    this.entrando.set(true);

    await submit(this.loginForm, async () => {
      const { cpf, senha } = this.modelo();
      try {
        await this.sessao.entrar({ cpf: somenteDigitos(cpf), senha });
        await this.router.navigateByUrl(rotaInicial(this.sessao.perfis()));
      } catch (e) {
        const { status, mensagem } = lerErro(e);
        this.erro.set(status === 401 ? 'CPF ou senha incorretos. Confira os dados e tente de novo.' : mensagem);
      }
      return null;
    });

    this.entrando.set(false);
  }
}
