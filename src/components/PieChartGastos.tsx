import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { GraficoPizzaItem } from '../models';
import { formatarMoeda } from '../utils/formatters';

const CORES_FATIAS = [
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

/**
 * Gera o path SVG de uma fatia de pizza (ângulos em graus, 0° no topo).
 */
function pathFatia(
  cx: number,
  cy: number,
  raio: number,
  anguloInicioDeg: number,
  aberturaDeg: number
): string {
  if (aberturaDeg <= 0.01) return '';
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const a0 = rad(anguloInicioDeg - 90);
  const a1 = rad(anguloInicioDeg + aberturaDeg - 90);
  const x1 = cx + raio * Math.cos(a0);
  const y1 = cy + raio * Math.sin(a0);
  const x2 = cx + raio * Math.cos(a1);
  const y2 = cy + raio * Math.sin(a1);
  const arcoGrande = aberturaDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${raio} ${raio} 0 ${arcoGrande} 1 ${x2} ${y2} Z`;
}

interface PieChartGastosProps {
  dados: GraficoPizzaItem[];
  /** Diâmetro do círculo em px; se omitido, calcula pela largura da tela */
  tamanho?: number;
}

export const PieChartGastos: React.FC<PieChartGastosProps> = ({
  dados,
  tamanho: tamanhoProp,
}) => {
  const larguraTela = Dimensions.get('window').width;
  const tamanho =
    tamanhoProp ?? Math.min(220, Math.max(180, larguraTela - 96));

  const filtrados = dados.filter((d) => d.totalGasto > 0);
  const total = filtrados.reduce((s, d) => s + d.totalGasto, 0);

  if (filtrados.length === 0 || total <= 0) {
    return (
      <View style={[styles.vazio, { minHeight: tamanho * 0.5 }]}>
        <Text style={styles.vazioTexto}>
          Sem gastos por dependente neste mês para o gráfico
        </Text>
      </View>
    );
  }

  const cx = tamanho / 2;
  const cy = tamanho / 2;
  const raio = tamanho * 0.36;

  let anguloAcumulado = 0;
  const fatias = filtrados.map((item, i) => {
    const abertura = (item.totalGasto / total) * 360;
    const inicio = anguloAcumulado;
    anguloAcumulado += abertura;
    return {
      ...item,
      cor: CORES_FATIAS[i % CORES_FATIAS.length],
      inicio,
      abertura,
    };
  });

  return (
    <View style={styles.container}>
      <Svg width={tamanho} height={tamanho} viewBox={`0 0 ${tamanho} ${tamanho}`}>
        <G>
          {fatias.length === 1 ? (
            <Circle cx={cx} cy={cy} r={raio} fill={fatias[0].cor} />
          ) : (
            fatias.map((f, i) => (
              <Path
                key={`${f.nomeDependente}-${i}`}
                d={pathFatia(cx, cy, raio, f.inicio, f.abertura)}
                fill={f.cor}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            ))
          )}
        </G>
      </Svg>

      <View style={styles.legenda}>
        {fatias.map((f, i) => {
          const pct = total > 0 ? Math.round((f.totalGasto / total) * 100) : 0;
          return (
            <View key={`${f.nomeDependente}-leg-${i}`} style={styles.legendaLinha}>
              <View style={[styles.legendaCor, { backgroundColor: f.cor }]} />
              <View style={styles.legendaTextos}>
                <Text style={styles.legendaNome} numberOfLines={1}>
                  {f.nomeDependente}
                </Text>
                <Text style={styles.legendaDetalhe}>
                  {formatarMoeda(f.totalGasto)} ({pct}%)
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  vazio: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  vazioTexto: {
    color: '#757575',
    fontSize: 14,
    textAlign: 'center',
  },
  legenda: {
    marginTop: 12,
    width: '100%',
    paddingHorizontal: 4,
  },
  legendaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendaCor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  legendaTextos: {
    flex: 1,
    minWidth: 0,
  },
  legendaNome: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  legendaDetalhe: {
    fontSize: 13,
    color: '#1976D2',
    marginTop: 2,
  },
});

export default PieChartGastos;
