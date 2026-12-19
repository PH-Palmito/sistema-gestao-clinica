# Sistema de Gestão Clínica

Aplicação web para apoiar a rotina de uma clínica médica, reunindo o front-end em Angular e uma API REST em Spring Boot em um único repositório de portfólio.

> Projeto desenvolvido no contexto da unidade **Do Monolítico ao Microserviço**.

## Visão geral

O sistema centraliza informações e processos administrativos da clínica, oferecendo uma base para:

- cadastro e gerenciamento de pacientes;
- prontuários e atendimentos;
- agenda e acompanhamento da rotina clínica;
- usuários, autenticação e permissões;
- administração de clínicas, setores e convênios;
- auditoria, logs administrativos e relatórios.

## Arquitetura

```text
frontend/  ── HTTP/REST ──>  backend/  ──>  Banco de dados
 Angular                    Spring Boot
```

| Diretório | Responsabilidade | Principais tecnologias |
| --- | --- | --- |
| [`frontend/`](./frontend) | Interface web e consumo da API | Angular, TypeScript, Tailwind CSS |
| [`backend/`](./backend) | API REST, regras de negócio e segurança | Java 21, Spring Boot, Spring Security, JPA |

## Como executar

### Back-end

Pré-requisitos: Java 21 e Maven.

```bash
cd backend
./mvnw spring-boot:run
```

No Windows, use `mvnw.cmd spring-boot:run`.

### Front-end

Pré-requisitos: Node.js e npm.

```bash
cd frontend
npm install
npm start
```

Depois, acesse o endereço exibido pelo Angular no terminal.

> As configurações de banco, autenticação e URLs da API devem ser ajustadas conforme o ambiente local. Consulte os arquivos de configuração de cada módulo antes da execução.

## Organização do repositório

- `backend/`: código-fonte da API e regras de negócio;
- `frontend/`: aplicação web;
- `README.md`: documentação do projeto.

Os históricos de commits dos dois repositórios originais foram preservados nas respectivas pastas.

## Repositórios de origem

- [TEDUND1BESNOTT1GR4_BACK](https://github.com/PH-Palmito/TEDUND1BESNOTT1GR4_BACK)
- [TEDUND1BESNOTT1GR4_FRONT](https://github.com/PH-Palmito/TEDUND1BESNOTT1GR4_FRONT)

## Status

Projeto em desenvolvimento contínuo.

## Autor

**PH-Palmito**  
[GitHub](https://github.com/PH-Palmito)
