"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, TextArea } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { atualizarClinica, criarClinica } from "@/services/clinicas";
import type { ClinicaRequest, ClinicaResponse } from "@/types/api";
import { esquemaClinica, valoresIniciais, type ClinicaForm } from "./esquema";

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <legend className="mb-4 font-display text-lg font-semibold">{titulo}</legend>
      <div className="grid gap-4 sm:grid-cols-6">{children}</div>
    </fieldset>
  );
}

type Props = {
  clinica: ClinicaResponse | null; // null = cadastro novo
  aoSalvar: () => void;
  aoCancelar: () => void;
};

export function FormClinica({ clinica, aoSalvar, aoCancelar }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ClinicaForm, unknown, ClinicaRequest>({
    resolver: zodResolver(esquemaClinica),
    defaultValues: valoresIniciais(clinica),
  });

  async function aoEnviar(dados: ClinicaRequest) {
    try {
      if (clinica) {
        await atualizarClinica(clinica.idClinica, dados);
        toast.success("Clínica atualizada");
      } else {
        await criarClinica(dados);
        toast.success("Clínica cadastrada");
      }
      aoSalvar();
    } catch (e) {
      if (e instanceof ApiError) {
        // Erros de validação do back chegam por campo; mostramos em cada input.
        for (const [campo, mensagem] of Object.entries(e.campos)) {
          setError(campo as keyof ClinicaForm, { message: mensagem });
        }
        toast.error(e.message);
      }
    }
  }

  const erro = (campo: keyof ClinicaForm) => errors[campo]?.message;

  return (
    <form onSubmit={handleSubmit(aoEnviar)} noValidate className="space-y-8">
      <Grupo titulo="Identificação">
        <Field className="sm:col-span-6" rotulo="Razão social" required erro={erro("razaoSocial")} {...register("razaoSocial")} />
        <Field className="sm:col-span-3" rotulo="CNPJ" required inputMode="numeric" dica="Somente números" erro={erro("cnpj")} {...register("cnpj")} />
        <Field className="sm:col-span-3" rotulo="Responsável legal" required erro={erro("nomeResponsavelLegalClinica")} {...register("nomeResponsavelLegalClinica")} />
        <Field className="sm:col-span-6" rotulo="Atividade principal" erro={erro("atividadePrincipalClinica")} {...register("atividadePrincipalClinica")} />
        <TextArea className="sm:col-span-6" rotulo="Missão" erro={erro("missaoClinica")} {...register("missaoClinica")} />
      </Grupo>

      <Grupo titulo="Endereço">
        <Field className="sm:col-span-2" rotulo="CEP" required inputMode="numeric" dica="Somente números" erro={erro("cepClinica")} {...register("cepClinica")} />
        <Field className="sm:col-span-4" rotulo="Rua" required erro={erro("ruaClinica")} {...register("ruaClinica")} />
        <Field className="sm:col-span-3" rotulo="Bairro" required erro={erro("bairroClinica")} {...register("bairroClinica")} />
        <Field className="sm:col-span-3" rotulo="Cidade" required erro={erro("cidadeClinica")} {...register("cidadeClinica")} />
        <Field className="sm:col-span-2" rotulo="UF" required maxLength={2} erro={erro("estadoClinica")} {...register("estadoClinica")} />
        <Field className="sm:col-span-4" rotulo="País" required erro={erro("paisClinica")} {...register("paisClinica")} />
      </Grupo>

      <Grupo titulo="Contato">
        <Field className="sm:col-span-3" rotulo="E-mail" type="email" erro={erro("emailClinica")} {...register("emailClinica")} />
        <Field className="sm:col-span-3" rotulo="Telefone" type="tel" erro={erro("telefoneClinica")} {...register("telefoneClinica")} />
      </Grupo>

      <Grupo titulo="Registros e alvarás">
        <Field className="sm:col-span-3" rotulo="Alvará de funcionamento" erro={erro("numeroAlvaraFuncionamentoClinica")} {...register("numeroAlvaraFuncionamentoClinica")} />
        <Field className="sm:col-span-3" rotulo="Alvará sanitário" erro={erro("numeroAlvaraSanitario")} {...register("numeroAlvaraSanitario")} />
        <Field className="sm:col-span-2" rotulo="CRM da clínica" erro={erro("registroCrmClinica")} {...register("registroCrmClinica")} />
        <Field className="sm:col-span-2" rotulo="Diretor técnico" erro={erro("diretorTecnicoClinica")} {...register("diretorTecnicoClinica")} />
        <Field className="sm:col-span-2" rotulo="CRM do diretor" erro={erro("crmDiretorTecnicoClinica")} {...register("crmDiretorTecnicoClinica")} />
      </Grupo>

      <div className="sticky bottom-0 -mx-6 -mb-6 flex justify-end gap-2 border-t border-line bg-paper px-6 py-4">
        <Button type="button" variante="secundario" onClick={aoCancelar}>
          Cancelar
        </Button>
        <Button type="submit" carregando={isSubmitting}>
          {clinica ? "Salvar alterações" : "Cadastrar clínica"}
        </Button>
      </div>
    </form>
  );
}
