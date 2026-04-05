import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTransacao, useCartao, useCategoria, useDependente } from '../contexts';
import { Transacao, TransacaoRequest, getParcelamentoText } from '../models';
import { formatarMoeda, getNomeMes, formatarData } from '../utils/formatters';

const TransacaoListTab: React.FC = () => {
  const {
    transacoes,
    mesSelecionado,
    anoSelecionado,
    isLoading,
    carregarTransacoes,
    setMesSelecionado,
    setAnoSelecionado,
    salvarTransacao,
    calcularTotal,
  } = useTransacao();

  const { cartoes, carregarCartoes } = useCartao();
  const { categorias, carregarCategorias } = useCategoria();
  const { dependentes, carregarDependentes } = useDependente();

  const [modalVisible, setModalVisible] = useState(false);
  const [seletorMesVisible, setSeletorMesVisible] = useState(false);
  const [novaTransacao, setNovaTransacao] = useState<TransacaoRequest>({
    idCategoria: 0,
    idCartao: 0,
    idDependente: 0,
    numeroParcelas: 1,
    parcelaAtual: 1,
    dataCompra: new Date().toISOString().split('T')[0],
    valor: 0,
    descricao: '',
  });

  useEffect(() => {
    carregarCartoes();
    carregarCategorias();
    carregarDependentes();
  }, []);

  const handleRefresh = () => {
    carregarTransacoes(mesSelecionado, anoSelecionado);
  };

  const handleMesAnterior = () => {
    let novoMes = mesSelecionado - 1;
    let novoAno = anoSelecionado;
    if (novoMes < 1) {
      novoMes = 12;
      novoAno--;
    }
    setMesSelecionado(novoMes);
    setAnoSelecionado(novoAno);
    carregarTransacoes(novoMes, novoAno);
  };

  const handleMesPosterior = () => {
    let novoMes = mesSelecionado + 1;
    let novoAno = anoSelecionado;
    if (novoMes > 12) {
      novoMes = 1;
      novoAno++;
    }
    setMesSelecionado(novoMes);
    setAnoSelecionado(novoAno);
    carregarTransacoes(novoMes, novoAno);
  };

  const handleSalvarTransacao = async () => {
    if (!novaTransacao.descricao.trim()) {
      Alert.alert('Atenção', 'Digite a descrição da transação');
      return;
    }
    if (novaTransacao.idCartao === 0) {
      Alert.alert('Atenção', 'Selecione um cartão');
      return;
    }
    if (novaTransacao.idCategoria === 0) {
      Alert.alert('Atenção', 'Selecione uma categoria');
      return;
    }
    if (novaTransacao.idDependente === 0) {
      Alert.alert('Atenção', 'Selecione um dependente');
      return;
    }
    if (novaTransacao.valor <= 0) {
      Alert.alert('Atenção', 'Digite um valor válido');
      return;
    }

    const success = await salvarTransacao(novaTransacao);
    if (success) {
      setModalVisible(false);
      setNovaTransacao({
        idCategoria: 0,
        idCartao: 0,
        idDependente: 0,
        numeroParcelas: 1,
        parcelaAtual: 1,
        dataCompra: new Date().toISOString().split('T')[0],
        valor: 0,
        descricao: '',
      });
    }
  };

  const renderTransacao = ({ item }: { item: Transacao }) => (
    <View style={styles.transacaoCard}>
      <View style={styles.transacaoHeader}>
        <Text style={styles.transacaoDescricao}>{item.descricao}</Text>
        <Text style={styles.transacaoValor}>{formatarMoeda(item.valor)}</Text>
      </View>
      <View style={styles.transacaoDetails}>
        <View style={styles.transacaoDetailRow}>
          <Ionicons name="pricetag-outline" size={12} color="#757575" />
          <Text style={styles.transacaoDetail}> {item.nomeCategoria || 'Sem categoria'}</Text>
        </View>
        <View style={styles.transacaoDetailRow}>
          <Ionicons name="card-outline" size={12} color="#757575" />
          <Text style={styles.transacaoDetail}> {item.nomeCartao || 'Sem cartao'}</Text>
        </View>
      </View>
      <View style={styles.transacaoFooter}>
        <View style={styles.transacaoDetailRow}>
          <Ionicons name="person-outline" size={12} color="#757575" />
          <Text style={styles.transacaoDetail}> {item.nomeDependente || 'Sem dependente'}</Text>
        </View>
        <Text style={styles.transacaoParcela}>
          {getParcelamentoText(item)}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Seletor de Mês */}
      <View style={styles.mesSelector}>
        <TouchableOpacity onPress={handleMesAnterior} style={styles.mesButton}>
          <Text style={styles.mesButtonText}>◀</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.mesDisplay}
          onPress={() => setSeletorMesVisible(true)}>
          <Text style={styles.mesText}>
            {getNomeMes(mesSelecionado)} {anoSelecionado}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleMesPosterior} style={styles.mesButton}>
          <Text style={styles.mesButtonText}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Transações */}
      {isLoading && transacoes.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={transacoes}
          keyExtractor={(item) => item.idTransacao.toString()}
          renderItem={renderTransacao}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color="#757575" />
              <Text style={styles.emptyText}>Nenhuma transação neste mês</Text>
              <Text style={styles.emptySubtext}>
                Adicione transações para acompanhar seus gastos
              </Text>
            </View>
          }
        />
      )}

      {/* Rodapé com Total + FAB */}
      {transacoes.length > 0 && (
        <View style={styles.footerRow}>
          <View style={styles.footer}>
            <Text style={styles.footerLabel}>Total do mês:</Text>
            <Text style={styles.footerValue}>{formatarMoeda(calcularTotal())}</Text>
          </View>
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setModalVisible(true)}>
            <Text style={styles.fabIcon}>+</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FAB quando não tem transações */}
      {transacoes.length === 0 && (
        <TouchableOpacity
          style={styles.fabAbsolute}
          onPress={() => setModalVisible(true)}>
          <Text style={styles.fabIconAbsolute}>+</Text>
        </TouchableOpacity>
      )}

      {/* Modal de Nova Transação */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Nova Transação</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Descrição</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Compra no mercado"
                  value={novaTransacao.descricao}
                  onChangeText={(text) =>
                    setNovaTransacao({ ...novaTransacao, descricao: text })
                  }
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Valor (R$)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0,00"
                  value={novaTransacao.valor > 0 ? novaTransacao.valor.toString() : ''}
                  onChangeText={(text) => {
                    const value = parseFloat(text.replace(',', '.')) || 0;
                    setNovaTransacao({ ...novaTransacao, valor: value });
                  }}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Cartão</Text>
                <View style={styles.optionsContainer}>
                  {cartoes.map((cartao) => (
                    <TouchableOpacity
                      key={cartao.idCartao}
                      style={[
                        styles.optionButton,
                        novaTransacao.idCartao === cartao.idCartao &&
                          styles.optionButtonSelected,
                      ]}
                      onPress={() =>
                        setNovaTransacao({
                          ...novaTransacao,
                          idCartao: cartao.idCartao,
                        })
                      }>
                      <Text
                        style={[
                          styles.optionText,
                          novaTransacao.idCartao === cartao.idCartao &&
                            styles.optionTextSelected,
                        ]}>
                        {cartao.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Categoria</Text>
                <View style={styles.optionsContainer}>
                  {categorias.map((categoria) => (
                    <TouchableOpacity
                      key={categoria.idCategoria}
                      style={[
                        styles.optionButton,
                        novaTransacao.idCategoria === categoria.idCategoria &&
                          styles.optionButtonSelected,
                        { borderLeftColor: categoria.cor, borderLeftWidth: 4 },
                      ]}
                      onPress={() =>
                        setNovaTransacao({
                          ...novaTransacao,
                          idCategoria: categoria.idCategoria,
                        })
                      }>
                      <Text
                        style={[
                          styles.optionText,
                          novaTransacao.idCategoria === categoria.idCategoria &&
                            styles.optionTextSelected,
                        ]}>
                        {categoria.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Dependente</Text>
                <View style={styles.optionsContainer}>
                  {dependentes.map((dependente) => (
                    <TouchableOpacity
                      key={dependente.idDependente}
                      style={[
                        styles.optionButton,
                        novaTransacao.idDependente === dependente.idDependente &&
                          styles.optionButtonSelected,
                      ]}
                      onPress={() =>
                        setNovaTransacao({
                          ...novaTransacao,
                          idDependente: dependente.idDependente,
                        })
                      }>
                      <Text
                        style={[
                          styles.optionText,
                          novaTransacao.idDependente === dependente.idDependente &&
                            styles.optionTextSelected,
                        ]}>
                        {dependente.nome}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>Parcelas</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1"
                    value={novaTransacao.numeroParcelas.toString()}
                    onChangeText={(text) =>
                      setNovaTransacao({
                        ...novaTransacao,
                        numeroParcelas: parseInt(text) || 1,
                      })
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.inputLabel}>Parcela Atual</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1"
                    value={novaTransacao.parcelaAtual.toString()}
                    onChangeText={(text) =>
                      setNovaTransacao({
                        ...novaTransacao,
                        parcelaAtual: parseInt(text) || 1,
                      })
                    }
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSalvarTransacao}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  mesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  mesButton: {
    padding: 12,
  },
  mesButtonText: {
    fontSize: 18,
    color: '#1976D2',
  },
  mesDisplay: {
    paddingHorizontal: 24,
  },
  mesText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 16,
  },
  transacaoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  transacaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transacaoDescricao: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    flex: 1,
  },
  transacaoValor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  transacaoDetails: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  transacaoDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  transacaoDetail: {
    fontSize: 12,
    color: '#757575',
  },
  transacaoFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transacaoParcela: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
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
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1976D2',
  },
  footer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  footerLabel: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  footerValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  fabAbsolute: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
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
    color: '#1976D2',
  },
  fabIconAbsolute: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 24,
    textAlign: 'center',
  },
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
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  optionButtonSelected: {
    backgroundColor: '#1976D2',
    borderColor: '#1976D2',
  },
  optionText: {
    fontSize: 12,
    color: '#424242',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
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

export default TransacaoListTab;
