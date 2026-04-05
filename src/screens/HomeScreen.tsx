import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, useCartao, useTransacao, useCategoria, useDependente } from '../contexts';
import CartaoListTab from '../components/CartaoListTab';
import DependenteListTab from '../components/DependenteListTab';
import TransacaoListTab from '../components/TransacaoListTab';
import CategoriaListTab from '../components/CategoriaListTab';
import GastosPorDependenteList from '../components/GastosPorDependenteList';

interface HomeScreenProps {
  navigation: any;
}

const tabs = [
  { id: 0, label: 'Cartoes', iconName: 'card-outline' as const },
  { id: 1, label: 'Dependentes', iconName: 'people-outline' as const },
  { id: 2, label: 'Transacoes', iconName: 'receipt-outline' as const },
  { id: 3, label: 'Categorias', iconName: 'pricetag-outline' as const },
  { id: 4, label: 'Resumo', iconName: 'bar-chart-outline' as const },
];

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [tabAtual, setTabAtual] = useState(0);

  const { user, logout } = useAuth();
  const { carregarCartoes } = useCartao();
  const { carregarTransacoes, mesSelecionado, anoSelecionado } = useTransacao();
  const { carregarCategorias } = useCategoria();
  const { carregarDependentes } = useDependente();

  useEffect(() => {
    carregarDadosIniciais();
  }, []);

  const carregarDadosIniciais = async () => {
    await Promise.all([
      carregarCartoes(),
      carregarTransacoes(),
      carregarCategorias(),
      carregarDependentes(),
    ]);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Deseja realmente sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const renderTabContent = () => {
    switch (tabAtual) {
      case 0:
        return <CartaoListTab />;
      case 1:
        return <DependenteListTab />;
      case 2:
        return <TransacaoListTab />;
      case 3:
        return <CategoriaListTab navigation={navigation} />;
      case 4:
        return <GastosPorDependenteList />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>App Financeiro</Text>
          <Text style={styles.headerSubtitle}>Olá, {user?.nome?.split(' ')[0] || 'Usuário'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {renderTabContent()}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabItem,
              tabAtual === tab.id && styles.tabItemActive,
            ]}
            onPress={() => setTabAtual(tab.id)}>
            <Ionicons
              name={tab.iconName}
              size={20}
              color={tabAtual === tab.id ? '#1976D2' : '#757575'}
            />
            <Text
              style={[
                styles.tabLabel,
                tabAtual === tab.id && styles.tabLabelActive,
              ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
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
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#BBDEFB',
    marginTop: 4,
  },
  logoutButton: {
    padding: 8,
  },
  logoutIcon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingBottom: 20,
    paddingTop: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabItemActive: {
    borderTopWidth: 2,
    borderTopColor: '#1976D2',
    marginTop: -2,
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 10,
    color: '#757575',
  },
  tabLabelActive: {
    color: '#1976D2',
    fontWeight: '600',
  },
});

export default HomeScreen;
