import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useCategoria } from '../contexts';
import { Cartao } from '../models';
import { formatarMoeda } from '../utils/formatters';

interface CategoriasScreenProps {
  navigation: any;
  route: any;
}

const CategoriasScreen: React.FC<CategoriasScreenProps> = ({ navigation, route }) => {
  const { cartaoId } = route.params || {};

  const {
    categoriasComTotal,
    cartoes,
    cartaoSelecionado,
    isLoading,
    carregarCartoes,
    selecionarCartao,
    carregarCategoriasComTransacoes,
  } = useCategoria();

  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    carregarCartoes();
  }, []);

  useEffect(() => {
    if (cartaoId && cartoes.length > 0) {
      const cartao = cartoes.find(c => c.idCartao === cartaoId);
      if (cartao) {
        selecionarCartao(cartao);
      }
    }
  }, [cartaoId, cartoes]);

  const handleRefresh = () => {
    if (cartaoSelecionado) {
      carregarCategoriasComTransacoes(cartaoSelecionado.idCartao);
    }
  };

  const toggleExpand = (idCategoria: number) => {
    setExpanded(expanded === idCategoria ? null : idCategoria);
  };

  const totalGeral = categoriasComTotal.reduce((sum, cat) => sum + cat.total, 0);

  const renderCategoria = ({ item }: { item: typeof categoriasComTotal[0] }) => (
    <View style={styles.categoriaContainer}>
      <TouchableOpacity
        style={styles.categoriaHeader}
        onPress={() => toggleExpand(item.idCategoria)}>
        <View style={styles.categoriaInfo}>
          <View style={[styles.colorIndicator, { backgroundColor: item.cor }]} />
          <View style={styles.categoriaTexts}>
            <Text style={styles.categoriaNome}>{item.nome}</Text>
            <Text style={styles.categoriaQtd}>
              {item.transacoes.length} transação(ões)
            </Text>
          </View>
        </View>
        <View style={styles.categoriaValorContainer}>
          <Text style={styles.categoriaValor}>{formatarMoeda(item.total)}</Text>
          <Text style={styles.expandIcon}>
            {expanded === item.idCategoria ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>

      {expanded === item.idCategoria && (
        <View style={styles.transacoesContainer}>
          {item.transacoes.map((transacao) => (
            <View key={transacao.idTransacao} style={styles.transacaoItem}>
              <View style={styles.transacaoInfo}>
                <Text style={styles.transacaoDescricao}>{transacao.descricao}</Text>
                <Text style={styles.transacaoDetalhe}>
                  {transacao.dependenteNome} • {transacao.parcelaAtual}/{transacao.numeroParcelas}
                </Text>
              </View>
              <Text style={styles.transacaoValor}>{formatarMoeda(transacao.valor)}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  if (!cartaoSelecionado) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Categorias</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Selecione um cartão para ver as categorias</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Categorias</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.cartaoInfo}>
        <Text style={styles.cartaoNome}>
          {cartaoSelecionado.nome} (*{cartaoSelecionado.ultimosDigitos})
        </Text>
        <Text style={styles.cartaoTotal}>Total: {formatarMoeda(totalGeral)}</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={categoriasComTotal}
          keyExtractor={(item) => item.idCategoria.toString()}
          renderItem={renderCategoria}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhuma categoria com transações</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1976D2',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cartaoInfo: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  cartaoNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  cartaoTotal: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  categoriaContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoriaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  categoriaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 12,
  },
  categoriaTexts: {
    flex: 1,
  },
  categoriaNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  categoriaQtd: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  categoriaValorContainer: {
    alignItems: 'flex-end',
  },
  categoriaValor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  expandIcon: {
    fontSize: 10,
    color: '#757575',
    marginTop: 4,
  },
  transacoesContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingHorizontal: 16,
  },
  transacaoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  transacaoInfo: {
    flex: 1,
  },
  transacaoDescricao: {
    fontSize: 14,
    color: '#212121',
  },
  transacaoDetalhe: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  transacaoValor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
  },
});

export default CategoriasScreen;
