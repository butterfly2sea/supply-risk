<!--
 * @Author: liukun
 * @Date: 2023-12-15 10:15:55
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-27 15:53:43
 * @FilePath: \zh-supply-risk-assess\src\components\comprehensive\supplierDistribute.vue
-->
<script setup lang="ts">
import {onMounted, ref} from 'vue';
import _ from 'lodash';
import {getAreaDataApi, getSupplierListApi, getSupplierMapPointApi} from '@/api/comprehensive/supplierDistribute';
import {GeoJsonType, propertiesType, featureType} from '@/types/index';
import {filterEmptyQuery} from '@/utils/dataProcess';
type listQueryType = {
  pageIndex: number;
  pageSize: number;
  model: string; // 型号
  group: string; // 集团
  company: string; // 单位
  product: string; // 产品
  field: string; // 领域
  subdomain: string; // 子领域
  supplier: string; // 供应商
  isOrphanSupplier: string; // 是否孤源
  country: string; // 国家
  province: string; // 省份
  city: string; // 城市
  isHighPollutionSupplier: string;
  productSubstitute: string;
};
type areaType = {
  id: number;
  name: string;
};
const defaultListQuery: listQueryType = {
  pageIndex: 1,
  pageSize: 10,
  model: '',
  group: '',
  company: '',
  product: '',
  field: '',
  subdomain: '',
  supplier: '',
  isOrphanSupplier: '',
  country: '',
  province: '',
  city: '',
  isHighPollutionSupplier: '',
  productSubstitute: '',
};
const mapRef = ref('');
const map = ref();
const listQuery = ref<listQueryType>(_.cloneDeep(defaultListQuery)); // 查询信息
const tableData = ref([]); // 风险列表
const prohibitSelection = ref(false);
const countrys = ref<areaType[]>([]); // 国家列表
const provinces = ref<areaType[]>([]); // 省份列表
const status = ref(1); // 当前层级的状态, 用来判断缩放时如果层级是否发生变化
const citys = ref<areaType[]>([]); // 城市列表
const total = ref(0);
const popup = ref<any>();
onMounted(() => {
  getAreaData({type: 1});
  initMap();
});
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
    getList();
    map.value.on('click', 'circle-layer', (e: {features: featureType[]}) => {
      const coordinates = e.features[0].geometry.coordinates;
      const properties = e.features[0].properties;
      popup.value = new maplibregl.Popup();
      popup.value.setLngLat(coordinates).setHTML(`<h3>${properties.name}</h3>`).addTo(map.value);
    });
    const updateLayer = (layerType: number) => {
      if (status.value === layerType) return;
      status.value = layerType;
      clearLayer();
      addLayer(layerType);
    };
    map.value.on('zoom', () => {
      if (popup.value) popup.value.remove();
      const currentZoom = map.value.getZoom();
      if (currentZoom >= 4 && currentZoom < 6) {
        updateLayer(2); // 省份
      } else if (currentZoom >= 6) {
        updateLayer(3); // 城市
      } else {
        updateLayer(1); // 国家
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
const addLayer = async (level: number) => {
  // level: 1-国家，2-省份，3-城市
  const geojson: GeoJsonType = {
    type: 'FeatureCollection',
    features: [],
  };
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await getSupplierMapPointApi({...params, type: level});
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
      'circle-color': '#00ACF5',
      'circle-radius': 25,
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
      'text-field': ['get', 'count'], // Text content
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
// 获取列表
const getList = async () => {
  const params = _.cloneDeep(filterEmptyQuery(listQuery.value));
  const res = await getSupplierListApi(params);
  tableData.value = res.data.list || [];
  total.value = res.data.count;
  clearLayer();
  addLayer(status.value);
};
// 重置
const resetList = () => {
  listQuery.value = _.cloneDeep(defaultListQuery);
  provinces.value = [];
  citys.value = [];
  tableData.value = [];
  prohibitSelection.value = false;
  getList();
};
// 获取国/省/市数据
const getAreaData = async (value: {type: number; id?: number}) => {
  // type 1->国家 2->省份 3->城市
  const res = await getAreaDataApi(value);
  switch (value.type) {
    case 1:
      // countrys.value = res.data.filter((i, a) => a < 20) || [];
      countrys.value = res.data || [];
      provinces.value = [];
      citys.value = [];
      break;
    case 2:
      provinces.value = res.data || [];
      citys.value = [];
      break;
    case 3:
      citys.value = res.data || [];
      break;
    default:
      break;
  }
};
// 选择国家
const handleCountry = (e: string) => {
  prohibitSelection.value = false;
  listQuery.value.province = '';
  listQuery.value.city = '';
  if (e !== '中国') {
    prohibitSelection.value = true;
  } else {
    listQuery.value.productSubstitute = '';
  }
  getAreaData({type: 2});
};
// 选择省份
const handleProvince = (e: string) => {
  listQuery.value.city = '';
  getAreaData({type: 3, id: provinces.value.find(i => i.name === e)!.id});
};
const handleSizeChange = (val: number) => {
  listQuery.value.pageIndex = 1;
  listQuery.value.pageSize = val;
  getList();
};
const handleCurrentChange = (val: number) => {
  listQuery.value.pageIndex = val;
  getList();
};
</script>
<template>
  <div class="mainBox pad_r_10 height_100 overflow_auto">
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>产品信息</p>
      </div>
      <div class="zh-card-body">
        <el-form :model="listQuery" label-width="150px" class="pad_20">
          <el-row class="mar_b_20">
            <el-col :span="6">
              <el-form-item label="型号"> <el-input v-model="listQuery.model" clearable /> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="集团"> <el-input v-model="listQuery.group" clearable /> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="单位"> <el-input v-model="listQuery.company" clearable /> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="产品"> <el-input v-model="listQuery.product" clearable /> </el-form-item
            ></el-col>
          </el-row>
          <!-- <el-row>
            <el-col :span="6">
              <el-form-item label="领域"> <el-input v-model="listQuery.field" clearable /> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="子领域"> <el-input v-model="listQuery.subdomain" clearable /> </el-form-item
            ></el-col>
          </el-row> -->
        </el-form>
        <p class="supplier-title text_align_c f-10">供应商信息</p>
        <el-form :model="listQuery" label-width="150px" class="pad_20">
          <el-row class="mar_b_20">
            <el-col :span="6">
              <el-form-item label="供应商"> <el-input v-model="listQuery.supplier" clearable /> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="国家">
                <el-select v-model="listQuery.country" clearable placeholder="请选择" filterable class="width_100" @change="handleCountry">
                  <el-option v-for="item in countrys" :key="item.id" :label="item.name" :value="item.name" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="省份">
                <el-select v-model="listQuery.province" clearable placeholder="请选择" filterable class="width_100" :disabled="prohibitSelection" @change="handleProvince">
                  <el-option v-for="item in provinces" :key="item.id" :label="item.name" :value="item.name" />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="城市">
                <el-select v-model="listQuery.city" clearable placeholder="请选择" filterable class="width_100" :disabled="prohibitSelection">
                  <el-option v-for="item in citys" :key="item.id" :label="item.name" :value="item.name" />
                </el-select> </el-form-item
            ></el-col>
          </el-row>
          <el-row>
            <el-col :span="6">
              <el-form-item label="孤源">
                <el-select v-model="listQuery.isOrphanSupplier" clearable placeholder="请选择" class="width_100">
                  <el-option label="是" value="是" />
                  <el-option label="否" value="否" />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="高能耗">
                <el-select v-model="listQuery.isHighPollutionSupplier" clearable placeholder="请选择" class="width_100">
                  <el-option label="是" value="是" />
                  <el-option label="否" value="否" />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="6">
              <el-form-item label="可国产">
                <el-select v-model="listQuery.productSubstitute" :disabled="!prohibitSelection" clearable placeholder="请选择" class="width_100">
                  <el-option label="部分替代" value="部分替代" />
                  <el-option label="完全替代" value="完全替代" />
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="6" class="dis-flex flex-x-center">
              <el-button class="mar_l_30 f-7 pointer mar_r_20 reset-btn" @click="resetList">重置</el-button>
              <el-button class="mar_l_30 f-7 pointer" @click="getList">查询</el-button>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p id="title">供应商列表</p>
      </div>
      <div class="zh-card-body">
        <el-table :data="tableData" max-height="48vh" highlight-current-row>
          <el-table-column prop="id" label="编号" min-width="80" align="center" />
          <el-table-column prop="supplier" label="供应商" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="country" label="国家" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="province" label="省份" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="city" label="城市" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="model" label="型号" min-width="150" align="center" show-overflow-tooltip />
          <el-table-column prop="product" label="产品" min-width="100" align="center" show-overflow-tooltip />
        </el-table>
        <div class="pagination dis-flex flex-x-center mar_v_10">
          <el-pagination :current-page="listQuery.pageIndex" :page-sizes="[10, 20, 50, 100]" small :page-size="listQuery.pageSize" layout="total, prev,pager, next, sizes" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange"></el-pagination>
        </div>
      </div>
    </div>
    <div class="zh-card">
      <div class="zh-card-header dis-flex flex-x-center p-r">
        <p>供应商分布</p>
      </div>
      <div class="zh-card-body">
        <div ref="mapRef" class="map"></div>
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.supplier-title {
  height: 4.6875vh;
  font-weight: 600;
  line-height: 4.6875vh;
  background: #082132;
}

.reset-btn {
  margin-left: 7.552vw;
}

.zh-card-body {
  .map {
    height: 80vh;
  }
}
</style>
