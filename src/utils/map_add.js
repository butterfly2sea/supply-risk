/*
 * @Description: 添加地图layer和source
 * @Author: tianzaishuo
 * @Date: 2022-05-20 15:51:23
 * @LastEditors: liukun
 * @LastEditTime: 2024-02-21 10:11:51
 *
 */
//! 自定义sector的参数介绍
// 	RANGE        = "rg" //range
// 	ANGLE        = "ag" //angle
// 	YAW          = "yw" //yaw

import Vue from 'vue';
export function mapAdd(map) {
  const pulsingDot = Vue.prototype.$map.creatDot(map);
  map.hasImage('highLight') ? '' : map.addImage('highLight', pulsingDot, {pixelRatio: 3});

  //todo实体图层
  map.getLayer('places')
    ? ''
    : map.addLayer({
        id: 'places',
        type: 'symbol',
        source: 'places',
        layout: {
          'icon-image': '{iconId}',
          'icon-allow-overlap': true,
          'icon-rotate': ['get', 'yaw'],
          'icon-rotation-alignment': 'map',
          'icon-ignore-placement': true,
          'icon-size': 1,
          'text-field': ['get', 'entityDisplayName'],
          'text-font': ['NotoSans-Regular'],
          'text-offset': [0, 1.25],
          'text-anchor': 'top',
          'text-allow-overlap': true,
        },
        paint: {
          'icon-color': ['get', 'color'],
          'text-color': '#202',
          'text-halo-color': '#fff',
          'text-halo-width': 2,
        },
        filter: ['in', '$type', 'Point'],
      });
  //todo 高亮框图层
  map.getLayer('points')
    ? ''
    : map.addLayer({
        id: 'points',
        type: 'symbol',
        source: 'points',
        layout: {
          'icon-image': 'highLight',
          'icon-allow-overlap': true,
        },
      });

  //todo探测特效
  /*
   * @description: 探测特效
   * @param {"sector-stroke-opacity":0.1圆形扫描线, 0.2干扰线, 0.3扇形扫描线,0.4圆形范围} //sector-stroke-opacity 参数为设置特效线的类型
   */
  map.getLayer('disturb-line')
    ? ''
    : map.addLayer(
        {
          id: 'disturb-line',
          type: 'sector',
          source: 'places',
          layout: {
            visibility: 'visible',
          },
          paint: {
            'sector-radius': ['get', 'range'],
            'sector-color': ['get', 'color'],
            'sector-orient': ['get', 'yaw'],
            'sector-open': ['get', 'angle'],
            'sector-opacity': 0.1,
            'sector-stroke-width': 100,
            'sector-stroke-color': '#2eb3a5',
            'sector-stroke-opacity': 0.4,
            'sector-pitch-scale': 'map',
            'sector-pitch-alignment': 'map',
          },
          // filter: [
          //   'all',
          //   ['all', ['==', ['get', 'lt'], 'interferenceEffect']],
          //   ['==', ['get', 'sh'], true],
          // ],
        },
        '',
        {validate: false}
      );

  // todo实体图标
  map.getLayer('places-entity')
    ? ''
    : map.addLayer({
        id: 'places-entity',
        type: 'symbol',
        source: 'places',
        layout: {
          // 'icon-image': '10',
          'icon-image': '{ModelType}',
          'icon-allow-overlap': true,
          'icon-rotate': ['get', 'Yaw'],
          'icon-rotation-alignment': 'map',
          'icon-ignore-placement': true,
          'icon-size': 1,
          'text-field': ['get', 'InstanceName'],
          'text-font': ['NotoSans-Regular'],
          'text-offset': [0, 1.25],
          'text-anchor': 'top',
          'text-allow-overlap': true, //能否遮挡住其他图标(false会导致闪烁)
          visibility: 'visible',
        },
        paint: {
          'text-color': '#202',
          'text-halo-color': '#fff',
          'text-halo-width': 0.6,
          'icon-color': ['case', ['any', ['==', ['get', 'fs'], 1], ['==', ['get', 'ForceSideID'], 'red']], '#FF3737', ['any', ['==', ['get', 'fs'], 2], ['==', ['get', 'ForceSideID'], 'blue']], '#00B1FF', '#ffffff'],
        },
        // filter: ['all', ['==', ['get', 'lt'], 'iconEffect'], ['==', ['get', 'sh'], true]],
      });

  //todo 刚进来默认展示点
  map.addLayer({
    id: 'places-entity-circle',
    type: 'circle',
    source: 'places',
    layout: {
      visibility: 'visible',
    },
    paint: {
      'circle-radius': 5,
      'circle-color': ['case', ['any', ['==', ['get', 'fs'], 1], ['==', ['get', 'ForceSideID'], 'red']], '#FF3737', ['any', ['==', ['get', 'fs'], 2], ['==', ['get', 'ForceSideID'], 'blue']], '#00B1FF', '#ffffff'],
    },
    filter: ['all', ['==', ['get', 'sh'], true]],
  });
  //todo 尾迹线
  /**
   * @description: 尾迹线
   * @param {*} fs 0 红方 1 蓝方
   * @return {*}
   */
  map.getLayer('tailline')
    ? ''
    : map.addLayer({
        id: 'tailline',
        type: 'line',
        source: 'places',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': ['case', ['any', ['==', ['get', 'fs'], 1], ['==', ['get', 'ForceSideID'], 1]], '#FF3737', ['any', ['==', ['get', 'fs'], 2], ['==', ['get', 'ForceSideID'], 2]], '#00B1FF', '#ffffff'],
          'line-opacity': 0.3,
          'line-width': 1,
        },
        filter: ['all', ['==', ['get', 'lt'], 'pathEffect'], ['==', ['get', 'sh'], true]],
      });

  //todo 添加通讯线
  map.getLayer('communication-line')
    ? ''
    : map.addLayer({
        id: 'communication-line',
        type: 'line',
        source: 'places',
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-width': 2,
          'line-color': '#2eb3a5',
          'line-dasharray': [1, 2, 2, 2],
        },
        filter: ['==', ['get', 'lt'], 'commEffect'],
      });

  //todo 添加路网区域
  map.getLayer('road-network')
    ? ''
    : map.addLayer({
        id: 'road-network',
        type: 'line',
        source: 'places',
        paint: {
          'line-width': 2,
          'line-opacity': 1,
          'line-color': '#f00',
        },
      });
}
