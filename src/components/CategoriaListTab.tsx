import React, { useState } from 'react';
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
import { useCategoria } from '../contexts';
import { Categoria, CategoriaRequest, CORES_CATEGORIAS } from '../models';

interface CategoriaListTabProps {
  navigation: any;
}

const CategoriaListTab: React.FC<CategoriaListTabProps> = ({ navigation }) => {
  const {
    categorias,
    cartoes,
    isLoading,
    carregarCategorias,
    salvarCategoria,
  } = useCategoria();

  const [modalVisible, setModalVisible] = useState(false);
  const [novaCategoria, setNovaCategoria] = useState<CategoriaRequest>({
    nome: '',
    cor: CORES_CATEGORIAS[0],
  });

  const handleRefresh = () => {
    carregarCategorias();
  };

  const handleSalvarCategoria = async () => {
    if (!novaCategoria.nome.trim()) {
      Alert.alert('Atenção', 'Digite o nome da categoria');
      return;
    }

    const success = await salvarCategoria(novaCategoria);
    if (success) {
      setModalVisible(false);
      setNovaCategoria({
        nome: '',
        cor: CORES_CATEGORIAS[0],
      });
    }
  };

  const handleVerCategorias = (cartaoId: number) => {
    navigation.navigate('Categorias', { cartaoId });
  };

  const renderCategoria = ({ item }: { item: Categoria }) => (
    <View style={styles.categoriaCard}>
      <View style={[styles.colorIndicator, { backgroundColor: item.cor }]} />
      <View style={styles.categoriaInfo}>
        <Text style={styles.categoriaNome}>{item.nome}</Text>
        <Text style={styles.categoriaStatus}>
          {item.situacao === 'Ativo' ? '✓ Ativo' : '✗ Inativo'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Seletor de Cartão para ver categorias */}
      {cartoes.length > 0 && (
        <View style={styles.cartaoSelector}>
          <Text style={styles.selectorLabel}>Ver gastos por categoria:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {cartoes.map((cartao) => (
              <TouchableOpacity
                key={cartao.idCartao}
                style={styles.cartaoChip}
                onPress={() => handleVerCategorias(cartao.idCartao)}>
                <Text style={styles.cartaoChipText}>
                  {cartao.nome} →
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Lista de Categorias */}
      {isLoading && categorias.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={categorias}
          keyExtractor={(item) => item.idCategoria.toString()}
          renderItem={renderCategoria}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="pricetag-outline" size={64} color="#757575" />
              <Text style={styles.emptyText}>Nenhuma categoria cadastrada</Text>
              <Text style={styles.emptySubtext}>
                Crie categorias para organizar suas transações
              </Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Modal de Nova Categoria */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nova Categoria</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Alimentação"
                value={novaCategoria.nome}
                onChangeText={(text) =>
                  setNovaCategoria({ ...novaCategoria, nome: text })
                }
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Cor</Text>
              <View style={styles.coresContainer}>
                {CORES_CATEGORIAS.map((cor) => (
                  <TouchableOpacity
                    key={cor}
                    style={[
                      styles.corOption,
                      { backgroundColor: cor },
                      novaCategoria.cor === cor && styles.corOptionSelected,
                    ]}
                    onPress={() =>
                      setNovaCategoria({ ...novaCategoria, cor })
                    }>
                    {novaCategoria.cor === cor && (
                      <Text style={styles.corCheckmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.previewContainer}>
              <Text style={styles.previewLabel}>Preview:</Text>
              <View style={styles.previewCard}>
                <View
                  style={[
                    styles.colorIndicator,
                    { backgroundColor: novaCategoria.cor },
                  ]}
                />
                <Text style={styles.previewNome}>
                  {novaCategoria.nome || 'Nome da categoria'}
                </Text>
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
                onPress={handleSalvarCategoria}>
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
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
  cartaoSelector: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  selectorLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
  cartaoChip: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  cartaoChipText: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  categoriaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  colorIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 16,
  },
  categoriaInfo: {
    flex: 1,
  },
  categoriaNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  categoriaStatus: {
    fontSize: 12,
    color: '#4CAF50',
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
  fab: {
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
  coresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  corOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  corOptionSelected: {
    borderWidth: 3,
    borderColor: '#212121',
  },
  corCheckmark: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  previewContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  previewLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 8,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
  },
  previewNome: {
    fontSize: 16,
    color: '#424242',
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

export default CategoriaListTab;
