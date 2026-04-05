/**
 * CartaoListTab — aba que lista cartões de crédito e permite cadastrar um novo.
 *
 * Conceitos que você vai ver aqui:
 * - Hooks: useState (estado local), useEffect (efeitos ao mudar dependências)
 * - Context API: useCartao() para dados e funções compartilhadas (sem passar props em cascata)
 * - Lista virtualizada: FlatList (melhor performance que map em listas longas)
 * - Formulário controlado: value + onChangeText ligados ao estado React
 * - Modal: tela sobreposta para o formulário de novo cartão
 */

// React: biblioteca de interface. useState guarda valores que, ao mudar, re-renderizam o componente.
// useEffect executa código depois do render (ex.: quando o modal abre).
import React, { useState, useEffect } from 'react';
// Componentes prontos do React Native (cada um vira um elemento nativo no celular).
import {
  View, // container genérico (como uma <div> na web)
  Text, // texto
  StyleSheet, // estilos otimizados (objetos registrados uma vez)
  FlatList, // lista com reciclagem de itens (scroll eficiente)
  TouchableOpacity, // área clicável com feedback visual de “apertar”
  ActivityIndicator, // “loading” girando
  RefreshControl, // puxar a lista para baixo para atualizar (pull-to-refresh)
  Modal, // janela sobreposta
  TextInput, // campo de texto editável
  Alert, // diálogo nativo de alerta (OK, mensagens)
  ScrollView, // área com rolagem (útil quando o conteúdo do modal é maior que a tela)
} from 'react-native';
// Ícones vetoriais do pacote que vem com Expo.
import { Ionicons } from '@expo/vector-icons';
// Hook customizado: expõe cartões, loading e salvarCartao vindo do CartaoContext.
import { useCartao } from '../contexts';
// Tipos TypeScript: Cartao = o que vem da API; CartaoRequest = o que enviamos ao criar/editar.
import { Cartao, CartaoRequest } from '../models';
import {
  formatarMoeda, // ex.: número → "R$ 1.234,56" para mostrar na lista
  formatarMoedaInputDigitos, // dígitos crus → string mascarada no input
  digitosCentavosParaReais, // "12345" centavos → 123.45 reais
  reaisParaDigitosCentavos, // valor em reais → string de centavos para o estado do input
} from '../utils/formatters';

// Lista fixa de bandeiras — constante fora do componente para não recriar a cada render.
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard', 'Outros'];

/**
 * Converte o texto digitado no campo “dia” (fechamento/vencimento) em número seguro.
 *
 * - Só aceita dígitos; no máximo 2 (dia do mês).
 * - Retorna 0 quando vazio: o TextInput mostra '' e na hora de salvar validamos 1–31.
 * - Evita o bug de parseInt('') || 1 que impedia apagar o campo.
 */
const parseDiaCartao = (text: string): number => {
  // \D = “não dígito”; g = global → remove tudo que não for 0–9
  const digits = text.replace(/\D/g, '').slice(0, 2);
  if (digits === '') return 0;
  const n = parseInt(digits, 10); // base 10
  if (Number.isNaN(n)) return 0;
  // Garante dia entre 1 e 31 (mês calendário).
  return Math.min(31, Math.max(1, n));
};

// React.FC = Functional Component — componente escrito como função.
const CartaoListTab: React.FC = () => {
  // Desestruturação: pegamos só o que precisamos do contexto de cartão.
  const { cartoes, isLoading, carregarCartoes, salvarCartao, excluirCartao } =
    useCartao();

  // modalVisible: boolean — se true, o Modal do formulário aparece.
  const [modalVisible, setModalVisible] = useState(false);

  // Objeto único com todos os campos do formulário “novo cartão”.
  // Tipado como CartaoRequest para bater com o que a API espera.
  const [novoCartao, setNovoCartao] = useState<CartaoRequest>({
    nome: '',
    bandeira: 'Visa',
    ultimosDigitos: '',
    diaFechamento: 1,
    diaVencimento: 10,
    limiteTotal: 0,
  });

  /**
   * Para a máscara de moeda, guardamos só os dígitos (centavos) em string.
   * O valor numérico em reais fica em novoCartao.limiteTotal, derivado desses dígitos.
   * Separar assim evita conflito entre “o que o usuário digita” e “como aparece formatado”.
   */
  const [limiteDigitos, setLimiteDigitos] = useState('');

  /**
   * useEffect roda depois da pintura na tela.
   * Dependência [modalVisible]: quando o modal abre (true), sincronizamos limiteDigitos
   * com o limite já existente em novoCartao (ex.: se no futuro abrir para edição).
   */
  useEffect(() => {
    if (modalVisible) {
      setLimiteDigitos(reaisParaDigitosCentavos(novoCartao.limiteTotal));
    }
  }, [modalVisible]);

  // Chamado pelo RefreshControl ao puxar a lista para baixo.
  const handleRefresh = () => {
    carregarCartoes();
  };

  const confirmarExcluirCartao = (item: Cartao) => {
    Alert.alert(
      'Excluir cartão',
      `Deseja remover "${item.nome}"? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const result = await excluirCartao(item.idCartao);
            if (!result.ok) {
              Alert.alert('Erro', result.error);
            }
          },
        },
      ]
    );
  };

  // async porque salvarCartao fala com a API (rede) e retorna Promise.
  const handleSalvarCartao = async () => {
    // Validações em cascata: qualquer falha mostra Alert e interrompe com return.
    if (!novoCartao.nome.trim()) {
      Alert.alert('Atenção', 'Digite o nome do cartão');
      return;
    }
    if (!novoCartao.ultimosDigitos.trim() || novoCartao.ultimosDigitos.length !== 4) {
      Alert.alert('Atenção', 'Digite os 4 últimos dígitos do cartão');
      return;
    }
    if (novoCartao.limiteTotal <= 0) {
      Alert.alert('Atenção', 'Digite um limite válido');
      return;
    }
    if (
      novoCartao.diaFechamento < 1 ||
      novoCartao.diaFechamento > 31 ||
      novoCartao.diaVencimento < 1 ||
      novoCartao.diaVencimento > 31
    ) {
      Alert.alert(
        'Atenção',
        'Informe o dia de fechamento e o dia de vencimento entre 1 e 31'
      );
      return;
    }

    const success = await salvarCartao(novoCartao);
    if (success) {
      setModalVisible(false);
      // Reseta o formulário para o próximo cadastro.
      setNovoCartao({
        nome: '',
        bandeira: 'Visa',
        ultimosDigitos: '',
        diaFechamento: 1,
        diaVencimento: 10,
        limiteTotal: 0,
      });
      setLimiteDigitos('');
    }
  };

  /**
   * Função passada para FlatList como renderItem.
   * Recebe { item } — cada item é um Cartao da API.
   * Retorna a “célula” visual de um cartão na lista.
   */
  const renderCartao = ({ item }: { item: Cartao }) => (
    <View style={styles.cartaoCard}>
      <View style={styles.cartaoHeader}>
        <View style={styles.cartaoHeaderTextos}>
          <Text style={styles.cartaoNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <Text style={styles.cartaoBandeira}>{item.bandeira}</Text>
        </View>
        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={() => confirmarExcluirCartao(item)}
          accessibilityLabel={`Excluir cartão ${item.nome}`}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="trash-outline" size={22} color="#FFCDD2" />
        </TouchableOpacity>
      </View>
      <Text style={styles.cartaoNumero}>**** **** **** {item.ultimosDigitos}</Text>
      <View style={styles.cartaoFooter}>
        <View>
          <Text style={styles.cartaoLabel}>Limite</Text>
          <Text style={styles.cartaoValor}>{formatarMoeda(item.limiteTotal)}</Text>
        </View>
        <View>
          <Text style={styles.cartaoLabel}>Fechamento</Text>
          <Text style={styles.cartaoValor}>Dia {item.diaFechamento}</Text>
        </View>
        <View>
          <Text style={styles.cartaoLabel}>Vencimento</Text>
          <Text style={styles.cartaoValor}>Dia {item.diaVencimento}</Text>
        </View>
      </View>
    </View>
  );

  return (
    // View raiz ocupa a área da aba (flex 1 = esticar no pai).
    <View style={styles.container}>
      {/*
        Renderização condicional: se está carregando E a lista ainda está vazia,
        mostramos só o ActivityIndicator. Senão mostramos a FlatList.
        Assim o usuário não vê lista vazia “piscando” no primeiro load.
      */}
      {isLoading && cartoes.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={cartoes} // array de itens
          // keyExtractor: chave única por item — exigido para performance e reconciliação.
          keyExtractor={(item) => item.idCartao.toString()}
          renderItem={renderCartao} // função que desenha cada linha
          contentContainerStyle={styles.listContent} // estilo do “conteúdo interno” da lista (padding etc.)
          refreshControl={
            // Envolvendo onRefresh: ao soltar o dedo, chama carregarCartoes de novo.
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
          }
          // Quando data está vazio, FlatList pode mostrar este componente no lugar da lista.
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="card-outline" size={64} color="#757575" />
              <Text style={styles.emptyText}>Nenhum cartão cadastrado</Text>
              <Text style={styles.emptySubtext}>
                Adicione seu primeiro cartão para começar
              </Text>
            </View>
          }
        />
      )}

      {/*
        FAB (Floating Action Button): botão flutuante “+”.
        position absolute o tira do fluxo normal e coloca sobre a lista.
      */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Modal: visible controla aparecer/sumir; onRequestClose = botão voltar Android */}
      <Modal
        visible={modalVisible}
        animationType="slide" // animação de baixo para cima
        transparent={true} // permite ver o overlay escuro por trás
        onRequestClose={() => setModalVisible(false)}>
        {/* Overlay escuro semitransparente */}
        <View style={styles.modalOverlay}>
          {/* Card branco que sobe da base */}
          <View style={styles.modalContent}>
            {/* ScrollView: se o teclado ou campos forem altos, o usuário rola */}
            <ScrollView>
              <Text style={styles.modalTitle}>Novo Cartão</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nome do Cartão</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Nubank"
                  value={novoCartao.nome}
                  // Form controlado: cada tecla atualiza o estado; React re-renderiza com o novo value.
                  onChangeText={(text) =>
                    setNovoCartao({ ...novoCartao, nome: text })
                  }
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bandeira</Text>
                <View style={styles.bandeirasContainer}>
                  {/* map: transforma o array BANDEIRAS em um TouchableOpacity por nome */}
                  {BANDEIRAS.map((bandeira) => (
                    <TouchableOpacity
                      key={bandeira} // lista em React sempre precisa de key estável
                      style={[
                        styles.bandeiraOption,
                        // Estilo extra só quando esta bandeira está selecionada
                        novoCartao.bandeira === bandeira &&
                          styles.bandeiraOptionSelected,
                      ]}
                      onPress={() =>
                        setNovoCartao({ ...novoCartao, bandeira })
                      }>
                      <Text
                        style={[
                          styles.bandeiraText,
                          novoCartao.bandeira === bandeira &&
                            styles.bandeiraTextSelected,
                        ]}>
                        {bandeira}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Últimos 4 dígitos</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0000"
                  value={novoCartao.ultimosDigitos}
                  onChangeText={(text) =>
                    setNovoCartao({
                      ...novoCartao,
                      // Só números, no máximo 4 caracteres
                      ultimosDigitos: text.replace(/\D/g, '').slice(0, 4),
                    })
                  }
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>

              {/* Dois campos lado a lado: flex 1 em cada divide o espaço */}
              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Dia Fechamento</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1"
                    value={
                      novoCartao.diaFechamento === 0
                        ? ''
                        : String(novoCartao.diaFechamento)
                    }
                    onChangeText={(text) =>
                      setNovoCartao({
                        ...novoCartao,
                        diaFechamento: parseDiaCartao(text),
                      })
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>Dia Vencimento</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="10"
                    value={
                      novoCartao.diaVencimento === 0
                        ? ''
                        : String(novoCartao.diaVencimento)
                    }
                    onChangeText={(text) =>
                      setNovoCartao({
                        ...novoCartao,
                        diaVencimento: parseDiaCartao(text),
                      })
                    }
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Limite Total (R$)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0,00"
                  // value formatado; o estado “cru” dos dígitos é limiteDigitos
                  value={formatarMoedaInputDigitos(limiteDigitos)}
                  onChangeText={(text) => {
                    const only = text.replace(/\D/g, '');
                    setLimiteDigitos(only);
                    setNovoCartao({
                      ...novoCartao,
                      limiteTotal: digitosCentavosParaReais(only),
                    });
                  }}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSalvarCartao}>
                  <Text style={styles.saveButtonText}>Salvar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

/**
 * StyleSheet.create registra os estilos uma vez.
 * Em vez de objetos inline no JSX, fica mais legível e o React Native otimiza.
 */
const styles = StyleSheet.create({
  // --- layout geral da aba ---
  container: {
    flex: 1, // ocupa todo o espaço disponível no pai
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center', // eixo principal (vertical com flex padrão column)
    alignItems: 'center', // eixo cruzado
  },
  listContent: {
    padding: 16,
    paddingBottom: 80, // espaço extra para o FAB não cobrir o último item
  },

  // --- card do cartão na lista ---
  cartaoCard: {
    backgroundColor: '#1976D2',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 4, // sombra no Android
    shadowColor: '#000', // sombra no iOS (conjunto shadow*)
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cartaoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  cartaoHeaderTextos: {
    flex: 1,
    minWidth: 0,
  },
  cartaoNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cartaoBandeira: {
    fontSize: 14,
    color: '#BBDEFB',
    marginTop: 4,
  },
  botaoExcluir: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  cartaoNumero: {
    fontSize: 20,
    fontFamily: 'monospace', // dígitos alinhados estilo “terminal”
    color: '#FFFFFF',
    letterSpacing: 2,
    marginBottom: 16,
  },
  cartaoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between', // três blocos distribuídos
  },
  cartaoLabel: {
    fontSize: 10,
    color: '#BBDEFB',
    marginBottom: 4,
  },
  cartaoValor: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // --- estado vazio da lista ---
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
  },

  // --- botão flutuante + ---
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28, // metade da largura = círculo
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },

  // --- modal: overlay + folha branca ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // preto 50% transparente
    justifyContent: 'flex-end', // conteúdo colado embaixo (sheet)
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%', // nunca cobrir a tela inteira (deixa ver um pouco do fundo)
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 24,
    textAlign: 'center',
  },

  // --- campos do formulário ---
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  rowInputs: {
    flexDirection: 'row',
  },
  bandeirasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // quebra linha quando não couber
    gap: 8, // espaço entre chips (RN recente suporta gap)
  },
  bandeiraOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  bandeiraOptionSelected: {
    backgroundColor: '#1976D2',
    borderColor: '#1976D2',
  },
  bandeiraText: {
    fontSize: 12,
    color: '#424242',
  },
  bandeiraTextSelected: {
    color: '#FFFFFF',
  },

  // --- rodapé do modal ---
  modalButtons: {
    flexDirection: 'row',
    marginTop: 24,
  },
  cancelButton: {
    flex: 1, // divide espaço com o botão salvar
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#757575',
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#1976D2',
    marginLeft: 8,
  },
  saveButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

// default export: import CartaoListTab from '...' sem chaves.
export default CartaoListTab;
