package clinica.sistemaGestao.domain.entity;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

import clinica.sistemaGestao.security.dto.UsuarioDTO;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
@SuperBuilder
@Getter
@Setter
@NoArgsConstructor
@Entity
@Inheritance(strategy = InheritanceType.JOINED)
public class Usuario {

    public Usuario(UsuarioDTO dto) {
    	setNomeUsuario(dto.nome());
    	setCpfUsuario(dto.cpf());
    	setDataCadastroUsuario(LocalDate.now());
    	setEmailUsuario(dto.email());
    	setFuncaoUsuario(dto.funcao());
    	setPerfis(dto.perfis());
    	setSetor(dto.setor());
	}

	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idUsuario;

    private String nomeUsuario;

    private String cpfUsuario;

    private String emailUsuario;

    private String telefoneUsuario;

    private String funcaoUsuario;

    private LocalDate dataCadastroUsuario;
    @Builder.Default
    private Boolean statusUsuario=true;
    @Builder.Default
    @ManyToMany
    @JoinTable(
        name = "perfil_usuario",
        joinColumns = @JoinColumn(name = "id_usuario"),
        inverseJoinColumns = @JoinColumn(name = "id_perfil")
    )
    private Set<Perfil> perfis = new HashSet<>();

    @ManyToOne
    @JoinColumn(name = "id_setor")
    private Setor setor;
    
    private String senhaArmazenada;
    
    @ManyToOne(optional = false)
    @JoinColumn(name = "id_clinica", nullable = false)
    private Clinica clinica;
}

