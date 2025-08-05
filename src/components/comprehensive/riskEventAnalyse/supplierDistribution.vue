<script setup lang="ts">
import {ref, onMounted, watch} from 'vue';
import {GeoJsonType, propertiesType, featureType} from '@/types/index';
import {getMapPointDistributionApi, getAreaSupplierListApi} from '@/api/comprehensive/riskEventAnalyse';
import {getGradingDataApi} from '@/api/riskEvent/earlyWarning';
import {eventWarningType} from '@/types/index';
type circleRadiusType = [string, [string, string], number] | number;
type colorSizeTipsType = {
  color: string;
  totalValue: string;
  maxValue: string;
  sizeLabel: string;
};
type circleColorType = [string, [string, string], ...Array<string | number>] | string;
const eventId = ref(0); // 事件id
const status = ref(1); // 当前层级的状态, 用来判断缩放时如果层级是否发生变化
const layerType = ref(1); // 当前层级 1-国家, 2-省份, 3-城市
const mapRef = ref('');
const supplierInfoDom = ref();
const popup = ref<any>();
const eventInfo = ref({
  riskIndexTotal: 0,
  eventCount: 0,
  maxRiskIndex: 0,
  name: '',
  count: 0,
});
const tableData = ref([]);
const map = ref();
const supplierInfoDomShow = ref(false);
const colorSizeTips = ref<colorSizeTipsType[]>([
  {color: '#f59999', totalValue: '', maxValue: '', sizeLabel: '小'},
  {color: '#f43838', totalValue: '', maxValue: '', sizeLabel: '中'},
  {color: '#f91111', totalValue: '', maxValue: '', sizeLabel: '大'},
]);
const props = defineProps({
  eventId: {
    type: Number,
    required: true,
  },
});
watch(
  () => props.eventId,
  newV => {
    eventId.value = newV;
    colorSizeTips.value.forEach(i => {
      i.totalValue = '';
      i.maxValue = '';
    });
    supplierInfoDomShow.value = false;
    if (popup.value) popup.value.remove();
    if (map.value?.loaded()) updateLayer(layerType.value, false);
  }
);
onMounted(() => {
  initWarnColor();
  initMap();
});
// 初始化风险指数预警颜色
const initWarnColor = async () => {
  const res = (await getGradingDataApi()).data?.list || [];
  if (!res.length) return;
  const riskIndexWarns = res.filter((i: eventWarningType) => i.categoryName === 'riskIndex').filter((i: eventWarningType) => i.level % 2 === 1);
  riskIndexWarns.forEach((item: eventWarningType, index: number) => {
    colorSizeTips.value[index].color = item.color;
  });
};
const initMap = () => {
  map.value = new maplibregl.Map({
    container: mapRef.value,
    style: `${configUrl.MapUrl}/sprite_scenario/map_dark.json`,
    center: [116.2529, 39.542],
    zoom: 1.2,
    pitchWithRotate: false, //倾斜
    antialias: false,
    dragRotate: false, //拖动旋转
  });
  map.value.on('load', () => {
    map.value.on('click', 'circle-layer', async (e: {features: featureType[]}) => {
      const coordinates = e.features[0].geometry.coordinates;
      const properties = e.features[0].properties;
      supplierInfoDomShow.value = true;
      eventInfo.value = Object.assign({count: 0}, properties);
      const res = await getAreaSupplierListApi({eventId: eventId.value, type: layerType.value, area: properties.name});
      tableData.value = res.data?.list;
      eventInfo.value.count = res.data.count;
      popup.value = new maplibregl.Popup();
      popup.value.setLngLat(coordinates).setDOMContent(supplierInfoDom.value).addTo(map.value);
    });
    map.value.on('zoom', () => {
      if (!eventId.value) return;
      if (popup.value) popup.value.remove();
      const currentZoom = map.value.getZoom();
      if (currentZoom >= 4 && currentZoom < 6) {
        layerType.value = 2;
        updateLayer(layerType.value); // 省份
      } else if (currentZoom >= 6) {
        layerType.value = 3;
        updateLayer(layerType.value); // 城市
      } else {
        layerType.value = 1;
        updateLayer(layerType.value); // 国家
      }
    });
    map.value.on('dragstart', () => {
      if (popup.value) popup.value.remove();
    });
    map.value.on('mouseenter', 'circle-layer', () => {
      map.value.getCanvas().style.cursor = 'pointer';
    });

    // Change it back to a pointer when it leaves.
    map.value.on('mouseleave', 'circle-layer', () => {
      map.value.getCanvas().style.cursor = '';
    });
  });
};
const updateLayer = (layerType: number, zoom = true) => {
  if (zoom && status.value === layerType) return;
  status.value = layerType;
  clearLayer();
  addLayer(layerType);
};
// 添加点位
const addLayer = async (level: number) => {
  // level: 1-国家，2-省份，3-城市
  const geojson: GeoJsonType = {
    type: 'FeatureCollection',
    features: [],
  };
  const res = await getMapPointDistributionApi({type: level, eventId: eventId.value});
  if (!res.data.length) {
    colorSizeTips.value.forEach(i => {
      i.totalValue = '';
      i.maxValue = '';
    });
    return;
  }
  geojson.features = res.data.map((i: propertiesType) => {
    return {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: i.coordinates,
      },
      properties: i,
    };
  });
  map.value.addLayer({
    id: 'circle-layer',
    type: 'circle',
    source: {
      type: 'geojson',
      data: geojson,
    },
    paint: {
      'circle-color': getPointColor(geojson, colorSizeTips.value.length),
      'circle-radius': getPointWidth(geojson, colorSizeTips.value.length),
      'circle-opacity': 0.7,
    },
  });
  map.value.addLayer({
    id: 'text-layer',
    type: 'symbol',
    source: 'circle-layer',
    layout: {
      'text-allow-overlap': true,
      'text-ignore-placement': false,
      'text-field': ['get', 'eventCount'], // Text content
      'text-font': ['NotoSans-Regular'],
      'text-size': 30, // Font size
    },
    paint: {
      'text-color': '#fff', // Text color
    },
  });
};
// 清空点位
const clearLayer = () => {
  if (map.value.getLayer('circle-layer')) map.value.removeLayer('circle-layer');
  if (map.value.getLayer('text-layer')) map.value.removeLayer('text-layer');
  if (map.value.getSource('circle-layer')) map.value.removeSource('circle-layer');
};
// 切割数组
const splitArrayBySize = (data: number[], segment: number) => {
  // 检查输入是否为数组
  if (!Array.isArray(data)) {
    throw new Error('Input must be an array.');
  }

  const sortedArr = [...new Set(data)].sort((a, b) => a - b);
  // 如果数组长度小于等于分组的长度，直接返回数组的每个元素作为一个分组
  if (sortedArr.length <= segment) return sortedArr.map(i => [i]);

  // 计算出每个分组中应该包含的基础元素个数 basicQuantity
  const basicQuantity = Math.floor(sortedArr.length / segment);
  // 取余, 计算出剩余的元素个数
  let remainder = sortedArr.length % segment;
  // 初始化分组长度数组
  const groupItemLength = new Array(segment).fill(basicQuantity);
  // 循环剩余的元素个数, 依次填充到分组长度数组中
  for (let i = 0; i < segment; i++) {
    if (!remainder) break;
    groupItemLength[i] += 1;
    remainder--;
  }
  const result = [];
  let currentIndex = 0;
  // 循环分组长度数组, 依次取出每个分组中的元素
  for (let i = 0; i < groupItemLength.length; i++) {
    const currentSegment = groupItemLength[i];
    const chunk = sortedArr.slice(currentIndex, currentIndex + currentSegment);
    result.push(chunk);
    currentIndex += currentSegment;
  }

  return result;
};
// 获取点位的宽度
const getPointWidth = (geojson: GeoJsonType, groupSize: number) => {
  const sizeGroup = splitArrayBySize(
    geojson.features.map(i => i.properties.riskIndexTotal),
    groupSize
  );
  const defaultSize = 20;
  const sizeStep = 10;
  let circleRadius: circleRadiusType = defaultSize;
  if (sizeGroup.length > 1) {
    circleRadius = ['step', ['get', 'riskIndexTotal'], defaultSize];
    for (let i = 0; i < sizeGroup.length - 1; i++) {
      circleRadius.push(sizeGroup[i + 1][0], defaultSize + sizeStep * (i + 1));
    }
  }
  return circleRadius;
};
// 获取点位的背景色
const getPointColor = (geojson: GeoJsonType, groupSize: number) => {
  let circleColor: circleColorType = colorSizeTips.value[0].color;
  const colorGroup = splitArrayBySize(
    geojson.features.map(i => i.properties.maxRiskIndex),
    groupSize
  );
  colorSizeTips.value[0].maxValue = colorGroup[0].length > 1 ? `${colorGroup[0][0]} - ${colorGroup[0][colorGroup[0].length - 1]}` : `${colorGroup[0][0]}`;
  if (colorGroup.length > 1) {
    circleColor = ['step', ['get', 'maxRiskIndex'], circleColor];
    for (let i = 0; i < colorGroup.length - 1; i++) {
      circleColor.push(colorGroup[i + 1][0], colorSizeTips.value[i + 1].color);
      colorSizeTips.value[i + 1].maxValue = colorGroup[i + 1].length > 1 ? `${colorGroup[i][colorGroup[i].length - 1]} - ${colorGroup[i + 1][colorGroup[i + 1].length - 1]}` : `${colorGroup[i + 1][0]}`;
    }
  }
  const sizeGroup = splitArrayBySize(
    geojson.features.map(i => i.properties.riskIndexTotal),
    groupSize
  );
  colorSizeTips.value[0].totalValue = sizeGroup[0].length > 1 ? `${sizeGroup[0][0]} - ${sizeGroup[0][sizeGroup[0].length - 1]}` : `${sizeGroup[0][0]}`;
  if (sizeGroup.length > 1) {
    for (let i = 0; i < sizeGroup.length - 1; i++) {
      colorSizeTips.value[i + 1].totalValue = sizeGroup[i + 1].length > 1 ? `${sizeGroup[i][sizeGroup[i].length - 1]} - ${sizeGroup[i + 1][sizeGroup[i + 1].length - 1]}` : `${sizeGroup[i + 1][0]}`;
    }
  }
  return circleColor;
};
</script>
<template>
  <div class="zh-card">
    <div class="zh-card-header dis-flex flex-x-center p-r">
      <p>风险直接影响供应商分布</p>
      <div v-if="colorSizeTips.filter(i => i.maxValue !== '').length">
        <div class="color-block dis-flex">
          <div class="mar_r_20 f-8">最大风险指数对应的颜色</div>
          <div v-for="item in colorSizeTips" :key="item.color" class="mar_r_30 dis-flex align-items">
            <span v-if="item.maxValue" :style="{background: item.color}" class="color-board mar_r_5"></span>
            <span class="f-7 value-color">{{ item.maxValue }}</span>
          </div>
        </div>
        <div class="size-block dis-flex">
          <div class="mar_r_20 f-8">风险指数总和对应的点位尺寸</div>
          <div v-for="item in colorSizeTips" :key="item.color" class="mar_r_30 dis-flex align-items">
            <span v-if="item.totalValue" class="f-8">{{ item.sizeLabel }}：</span>
            <span class="f-7 value-color">{{ item.totalValue }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="zh-card-body">
      <div ref="mapRef" class="map"></div>
    </div>
    <div v-show="supplierInfoDomShow" ref="supplierInfoDom">
      <el-descriptions direction="vertical" :column="5" border class="mar_b_5">
        <el-descriptions-item label="地区" width="20%" align="center" label-align="center">{{ eventInfo.name }}</el-descriptions-item>
        <el-descriptions-item label="供应商数量" width="20%" align="center" label-align="center">{{ eventInfo.count }}</el-descriptions-item>
        <el-descriptions-item label="风险数量" width="20%" align="center" label-align="center">{{ eventInfo.eventCount }}</el-descriptions-item>
        <el-descriptions-item label="风险最大指数" width="20%" align="center" label-align="center">{{ eventInfo.maxRiskIndex }}</el-descriptions-item>
        <el-descriptions-item label="风险指数总数" width="20%" align="center" label-align="center">{{ eventInfo.riskIndexTotal }} </el-descriptions-item>
      </el-descriptions>
      <el-table :data="tableData" border max-height="25vh">
        <el-table-column prop="supplier" label="供应商" width="200" align="center" show-overflow-tooltip />
        <el-table-column prop="product" label="产品" width="100" align="center" show-overflow-tooltip />
        <el-table-column prop="capacity" label="产能" width="80" align="center" />
        <el-table-column prop="riskDuration" label="持续天数" width="100" align="center" />
        <el-table-column prop="riskProbability" label="发生概率(%)" width="120" align="center" />
        <el-table-column prop="capacityRatio" label="产能降低比例(%)" width="180" align="center" />
      </el-table>
    </div>
  </div>
</template>
<style lang="less" scoped>
.map {
  height: 80vh;
}

.size-block {
  position: absolute;
  top: 50%;
  right: 30px;
  transform: translateY(-25%);
}

.color-block {
  position: absolute;
  top: 50%;
  left: 30px;
  transform: translateY(-25%);

  .color-board {
    width: 18px;
    height: 13px;
    border-radius: 3px;
  }
}

.value-color {
  color: #5fc6f1;
}

.el-table {
  :deep(thead) {
    .cell {
      font-size: 16px;
    }
  }

  :deep(tbody) {
    .cell {
      font-size: 14px;
    }
  }
}

:deep(.el-descriptions__label) {
  padding: 2px !important;
  font-size: 16px !important;
}

:deep(.el-descriptions__content) {
  padding: 2px !important;
  font-size: 14px !important;
}
</style>
