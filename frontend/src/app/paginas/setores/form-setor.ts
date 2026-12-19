import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FieldTree, FormField, form, submit } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { lerErro } from '../../core/api/erros';
import { ClinicaResponse, SetorResponse, UsuarioResponse } from '../../core/api/modelos';
import { Toaster } from '../../core/toast';
import { Campo } from '../../shared/campo';
import { Icone } from '../../shared/icone';
import { paraRequest, schemaSetor, SetorModelo, valoresIniciais } from './setor-form';
import { SetoresApi } from './setores-api';
import { UsuariosApi } from '../../core/api/usuarios-api';

@Component({
  selector: 'app-form-setor',
  imports: [Campo, FormField, Icone],
  templateUrl: './form-setor.html',
})
export class FormSetor implements OnInit {
  private readonly api = inject(SetoresApi);
  private readonly http = inject(HttpClient);
  private readonly toaster = inject(Toaster);
  private readonly usuariosApi = inject(UsuariosApi);

  readonly setor = input<SetorResponse | null>(null);
  readonly salvo = output<void>();
  readonly cancelado = output<void>();

  private readonly modelo = signal<SetorModelo>(valoresIniciais(null));
  protected readonly f = form(this.modelo, schemaSetor);
  protected readonly clinicas = signal<ClinicaResponse[]>([]);
  protected readonly carregandoClinicas = signal(true);
  protected readonly salvando = signal(false);
  protected readonly usuarios = signal<UsuarioResponse[]>([]);
  protected readonly carregandoUsuarios = signal(true);

  async ngOnInit() {
  this.modelo.set(valoresIniciais(this.setor()));

  try {
    const [clinicas, usuarios] = await Promise.all([
      firstValueFrom(
        this.http.get<ClinicaResponse[]>('/api/admin/clinicas', {
          params: { ativo: true },
        }),
      ),
      this.usuariosApi.listarAtivos(),
    ]);

    this.clinicas.set(clinicas);
    this.usuarios.set(usuarios);
  } catch (e) {
    this.toaster.erro(lerErro(e).mensagem);
  } finally {
    this.carregandoClinicas.set(false);
    this.carregandoUsuarios.set(false);
  }
}

  protected async salvar(evento: Event) {
    evento.preventDefault();
    this.salvando.set(true);

    await submit(this.f, async () => {
      const setor = this.setor();
      try {
        if (setor) {
          await this.api.atualizar(setor.idSetor, paraRequest(this.modelo()));
          this.toaster.sucesso('Setor atualizado');
        } else {
          await this.api.criar(paraRequest(this.modelo()));
          this.toaster.sucesso('Setor cadastrado');
        }
        this.salvo.emit();
        return null;
      } catch (e) {
        const erro = lerErro(e);
        this.toaster.erro(erro.mensagem);
        const campos = this.f as unknown as Record<string, FieldTree<string>>;
        return Object.entries(erro.campos)
          .filter(([campo]) => campo in this.modelo())
          .map(([campo, message]) => ({ fieldTree: campos[campo], kind: 'servidor', message }));
      }
    });

    this.salvando.set(false);
  }
}
