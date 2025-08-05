<!--
 * @Author: June
 * @Description: 1
 * @Date: 2023-09-28 10:50:02
 * @LastEditors: liukun
 * @LastEditTime: 2024-03-04 14:47:48
-->
<template>
  <div :class="`picker-pointer${activeClassName} dis-flex flex-x-center`" :style="{left: props.point.left + '%'}" @mousedown.stop="mouseClick" @click.stop="pointClick">
    <span :class="`child-point${activeClassName}`" />
    <el-icon v-show="activeClassName && colorPickerState[props.category].isShowColordisc" class="arrowIcon"><Bottom /></el-icon>
  </div>
</template>

<script name="AreaGradientPoint" lang="ts" setup>
import {computed} from 'vue';
import {useMouseEvents} from '@/hooks/index';
import {updateGradientActivePercent} from '@/utils/helpers/index';
import {colorPickerStore} from '@/pinia/colorPicker';
import {mainStore} from '@/pinia/main';
const getstyle = (sname: string) => {
  for (let i = 0; i < document.styleSheets.length; i++) {
    let rules: any;
    if (document.styleSheets[i].cssRules) {
      rules = document.styleSheets[i].cssRules;
    } else {
      rules = document.styleSheets[i].rules;
    }
    for (let j = 0; j < rules.length; j++) {
      if (rules[j].selectorText === sname) {
        return rules[j].style;
      }
    }
  }
};
const colorPickerState = colorPickerStore();
const store = mainStore();
const props = defineProps({
  index: {
    type: Number,
    required: true,
  },
  point: {
    type: Object,
    required: true,
  },
  width: {
    type: Number,
    default: 0,
  },
  positions: {
    type: Object,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
});
const pointClick = (event: any) => {
  colorPickerState[props.category].activePointIndex = props.index;
  colorPickerState[props.category].isShowColordisc = true;
  store.colorPickerKeys.forEach(i => {
    if (i.key !== props.category) colorPickerState[i.key].activePointIndex = -1;
  });
  const {red, green, blue, alpha} = colorPickerState[props.category].points[colorPickerState[props.category].activePointIndex];
  const color = `rgba(${red},${green},${blue},${alpha})`;
  colorPickerState[props.category].currentColor = color;
  getstyle('.pickerClass').setProperty('left', `${event.clientX - 162}px`, 'important');
  getstyle('.pickerClass').setProperty('top', `${event.clientY + 65}px`, 'important');
};
const activeClassName = computed(() => (colorPickerState[props.category].activePointIndex === props.index ? ' active' : ''));

const updateGradientLeft = (left: number) => {
  colorPickerState[props.category].points[props.index].left = left;
};
const changeObjectPositions = (event: {pageX: number}, {startX, offsetX}: {startX: number; offsetX: number}) => {
  const moveX = event.pageX - startX;
  offsetX += moveX;
  const left = updateGradientActivePercent(offsetX, props.width);
  return {
    positions: {
      offsetX,
      startX: event.pageX,
    },
    left,
  };
};
const mouseDownHandler = (event: {pageX: number; pageY: number}) => {
  const startX = event.pageX;
  const startY = event.pageY;
  const offsetX = Math.floor(startX - props.positions.x - 12); // 12 减去圆点的一半宽度
  colorPickerState[props.category].activePointIndex = props.index;
  return {
    startX,
    startY,
    offsetX,
  };
};
const mouseMoveHandler = (event: any, {startX, offsetX}: any) => {
  const {positions, left} = changeObjectPositions(event, {
    startX,
    offsetX,
  });
  updateGradientLeft(Math.round(left));
  return positions;
};
const mouseUpHandler = (event: any, {startX, offsetX}: any) => {
  const {positions, left} = changeObjectPositions(event, {
    startX,
    offsetX,
  });
  updateGradientLeft(Math.round(left));
  getstyle('.pickerClass').setProperty('left', `${event.clientX - 162}px`, 'important');
  getstyle('.pickerClass').setProperty('top', `${event.clientY + 65}px`, 'important');
  return positions;
};
const mouseEvents = useMouseEvents(mouseDownHandler, mouseMoveHandler, mouseUpHandler);
// 开始移动
const mouseClick = e => {
  if (props.point.left === 0 || props.point.left === 100) return;
  mouseEvents(e);
};
</script>
<style lang="less">
.picker-area {
  .picker-pointer {
    position: absolute;
    top: 1px;
    width: 24px;
    height: 24px;
    background: transparent;
    border: 1px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 4px 0 rgb(0 0 0 / 30%);
    transform: translateX(-50%);

    .child-point {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 3px;
      height: 3px;
      background: #fff;
      border-radius: 50%;
      opacity: 0;
      transform: translate(-50%, -50%);
      transition: opacity 0.33s;

      .active {
        opacity: 1;
      }
    }
  }
}

.color-preview-area {
  .hex {
    width: 65px;
  }

  .rgb {
    width: 40px;
  }
}

.picker-pointer {
  position: absolute;
  top: 7px;
  width: 24px;
  height: 24px;
  background: transparent;
  border: 1px solid #fff;
  border-radius: 50%;
  box-shadow: 0 0 4px 0 rgb(0 0 0 / 30%);
  cursor: pointer;

  .child-point {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 3px;
    height: 3px;
    background: #fff;
    border-radius: 50%;
    opacity: 0;
    cursor: pointer;
    transform: translate(-50%, -50%);
    transition: opacity 0.33s;
  }

  .arrowIcon {
    margin-top: 55px;
    color: #fff;
  }

  .active {
    opacity: 1;
  }
}

.btns {
  box-sizing: border-box;
  width: 100%;
  padding: 0 16px;

  .btn {
    padding: 2px 4px;
    margin-left: 8px;
    font-size: 13px;
    border: 1px solid #ccc;
    border-radius: 4px;
    cursor: pointer;
  }
}
// }
</style>
