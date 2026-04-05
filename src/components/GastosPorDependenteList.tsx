import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDependente, useTransacao } from '../contexts';
import { getInitials, GraficoPizzaItem } from '../models';
import { formatarMoeda, getNomeMes } from '../utils/formatters';
import { apiService } from '../services/api';
import PieChartGastos from './PieChartGastos';

const AVATAR_COLORS = [
  '#F44336',
  '#E91E63',
  '#9C27B0',
  '#673AB7',
  '#3F51B5',
  '#2196F3',
  '#03A9F4',
  '#00BCD4',
  '#009688',
  '#4CAF50',
];

const getAvatarColor = (index: number): string => {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
};

const GastosPorDependenteList: React.FC = () => {
  const { mesSelecionado, anoSelecionado, setMesSelecionado, setAnoSelecionado } = useTransacao();
  const {
    dependentesComTransacoes,
    isLoading,
    carregarDependentesComTransacoes,
  } = useDependente();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [dadosPizzaApi, setDadosPizzaApi] = useState<GraficoPizzaItem[]>([]);
  const [totalMesApi, setTotalMesApi] = useState<number>(0);
  const [graficoApiErro, setGraficoApiErro] = useState(false);

  useEffect(() => {
    carregarDependentesComTransacoes(mesSelecionado, anoSelecionado);
  }, [mesSelecionado, anoSelecionado]);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const data = await apiService.obterGraficoPizzaPorMes(
          mesSelecionado,
          anoSelecionado
        );
        if (ativo) {
          setDadosPizzaApi(data.dependentes);
          setTotalMesApi(data.totalMes);
          setGraficoApiErro(false);
        }
      } catch {
        if (ativo) {
          setDadosPizzaApi([]);
          setGraficoApiErro(true);
        }
      }
    })();
    return () => {
      ativo = false;
    };
  }, [mesSelecionado, anoSelecionado]);

  const segmentosGrafico = useMemo((): GraficoPizzaItem[] => {
    if (!graficoApiErro) {
      return dadosPizzaApi.filter((d) => d.totalGasto > 0);
    }
    return dependentesComTransacoes
      .filter((d) => d.total > 0)
      .map((d) => ({
        nomeDependente: d.nome,
        totalGasto: d.total,
      }));
  }, [graficoApiErro, dadosPizzaApi, dependentesComTransacoes]);

  const handleRefresh = () => {
    carregarDependentesComTransacoes(mesSelecionado, anoSelecionado);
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
  };

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const totalGeral = !graficoApiErro ? totalMesApi : dependentesComTransacoes.reduce((sum, dep) => sum + dep.total, 0);

  const renderDependente = ({
    item,
    index,
  }: {
    item: typeof dependentesComTransacoes[0];
    index: number;
  }) => (
    <View style={styles.dependenteCard}>
      <TouchableOpacity
        style={styles.dependenteHeader}
        onPress={() => toggleExpand(item.idDependente)}>
        <View style={styles.dependenteInfo}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: getAvatarColor(index) },
            ]}>
            <Text style={styles.avatarText}>{getInitials(item.nome)}</Text>
          </View>
          <View style={styles.dependenteTexts}>
            <Text style={styles.dependenteNome}>{item.nome}</Text>
            <Text style={styles.dependenteQtd}>
              {item.transacoes.length} transação(ões)
            </Text>
          </View>
        </View>
        <View style={styles.dependenteValorContainer}>
          <Text style={styles.dependenteValor}>{formatarMoeda(item.total)}</Text>
          <Text style={styles.expandIcon}>
            {expandedId === item.idDependente ? '▲' : '▼'}
          </Text>
        </View>
      </TouchableOpacity>

      {expandedId === item.idDependente && item.transacoes.length > 0 && (
        <View style={styles.transacoesContainer}>
          {item.transacoes.map((transacao) => (
            <View key={transacao.idTransacao} style={styles.transacaoItem}>
              <View style={styles.transacaoInfo}>
                <Text style={styles.transacaoDescricao}>{transacao.descricao}</Text>
                <Text style={styles.transacaoDetalhe}>
                  {transacao.nomeCategoria} • {transacao.nomeCartao}
                </Text>
              </View>
              <Text style={styles.transacaoValor}>
                {formatarMoeda(transacao.valor)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Seletor de Mês */}
      <View style={styles.mesSelector}>
        <TouchableOpacity onPress={handleMesAnterior} style={styles.mesButton}>
          <Text style={styles.mesButtonText}>◀</Text>
        </TouchableOpacity>
        <View style={styles.mesDisplay}>
          <Text style={styles.mesText}>
            {getNomeMes(mesSelecionado)} {anoSelecionado}
          </Text>
        </View>
        <TouchableOpacity onPress={handleMesPosterior} style={styles.mesButton}>
          <Text style={styles.mesButtonText}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* Total Geral */}
      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total do mês</Text>
        <Text style={styles.totalValor}>{formatarMoeda(totalGeral)}</Text>
      </View>

      <View style={styles.graficoCard}>
        <Text style={styles.graficoTitulo}>Distribuição por dependente</Text>
        <Text style={styles.graficoSubtitulo}>
          Mês selecionado: {getNomeMes(mesSelecionado)} {anoSelecionado}
        </Text>
        {graficoApiErro ? (
          <Text style={styles.graficoAviso}>
            Gráfico da API indisponível — exibindo totais com base nas transações
            carregadas.
          </Text>
        ) : null}
        <PieChartGastos dados={segmentosGrafico} />
      </View>

      {/* Lista de Dependentes */}
      {isLoading && dependentesComTransacoes.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1976D2" />
        </View>
      ) : (
        <FlatList
          data={dependentesComTransacoes}
          keyExtractor={(item) => item.idDependente.toString()}
          renderItem={renderDependente}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="bar-chart-outline" size={64} color="#757575" />
              <Text style={styles.emptyText}>Nenhum gasto neste mês</Text>
              <Text style={styles.emptySubtext}>
                Adicione transações para ver o resumo por dependente
              </Text>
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
  totalContainer: {
    backgroundColor: '#1976D2',
    padding: 20,
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: '#BBDEFB',
    marginBottom: 4,
  },
  totalValor: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  graficoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  graficoTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  graficoSubtitulo: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 12,
  },
  graficoAviso: {
    fontSize: 12,
    color: '#E65100',
    marginBottom: 12,
    lineHeight: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  dependenteCard: {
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
  dependenteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  dependenteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dependenteTexts: {
    flex: 1,
  },
  dependenteNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  dependenteQtd: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  dependenteValorContainer: {
    alignItems: 'flex-end',
  },
  dependenteValor: {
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
});

export default GastosPorDependenteList;
