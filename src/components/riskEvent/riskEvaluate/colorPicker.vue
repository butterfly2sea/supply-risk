<template>
  <div class="configColor" :style="pointsStyle">
    <div ref="pointsContainerRef" class="wh-full relative">
      <div v-if="showPointComp">
        <ColorPoint v-for="(point, index) in colorPickerState[props.category].points" :key="point.id" :index="index" :point="point" :positions="pointsContainerBoxInfo" :width="pointsContainerRef.clientWidth" :category="props.category"></ColorPoint>
      </div>
    </div>
    <div v-if="showPointComp" class="percentageBox relative" :style="{width: pointsContainerRef.clientWidth}">
      <div v-for="point in colorPickerState[props.category].points" :key="point.id" class="percentage" :style="{left: point.left + '%', transform: `translateX(${point.left ? -10 : 0}%)`}">{{ point.left }}%</div>
    </div>
  </div>
  <div v-if="colorPickerState[props.category].isShowColordisc">
    <el-color-picker id="colorPicker" v-model="colorPickerState[props.category].currentColor" popper-class="pickerClass" show-alpha @active-change="clickColor" @change="closeColor" />
  </div>
</template>

<script lang="ts" setup>
import {ref, computed, onMounted, nextTick, watch} from 'vue';
import ColorPoint from '@/components/riskEvent/riskEvaluate/colorPoint.vue';
import {generateGradientStyle} from '@/utils/helpers/index';
import {colorPickerStore} from '@/pinia/colorPicker';
const colorPickerState = colorPickerStore();
const pointsContainerBoxInfo = ref({});
const pointsContainerRef = ref();
const showPointComp = ref(false);
const props = defineProps({
  category: {
    type: String,
    required: true,
  },
});
window.addEventListener('click', event => {
  if (colorPickerState[props.category].isShowColordisc) {
    const rect = document.getElementsByClassName('pickerClass')[0].getBoundingClientRect();
    // 获取点击位置相对于视口的坐标
    const clickX = event.clientX;
    const clickY = event.clientY;
    // 检查点击位置是否在元素内部
    const isInsideElement = clickX >= rect.left && clickX <= rect.right && clickY >= rect.top && clickY <= rect.bottom;
    if (!isInsideElement) {
      colorPickerState[props.category].isShowColordisc = false;
      colorPickerState[props.category].activePointIndex = -1;
    }
  }
});
onMounted(() => {
  nextTick(() => {
    showPointComp.value = true;
    pointsContainerBoxInfo.value = pointsContainerRef.value?.getBoundingClientRect();
  });
});
window.addEventListener('resize', () => {
  pointsContainerBoxInfo.value = pointsContainerRef.value?.getBoundingClientRect();
  colorPickerState[props.category].isShowColordisc = false;
});
const clickColor = (val: string) => {
  const newcolor = val.slice(5, -1).split(',');
  colorPickerState[props.category].points[colorPickerState[props.category].activePointIndex].red = Number(newcolor[0]);
  colorPickerState[props.category].points[colorPickerState[props.category].activePointIndex].green = Number(newcolor[1]);
  colorPickerState[props.category].points[colorPickerState[props.category].activePointIndex].blue = Number(newcolor[2]);
  colorPickerState[props.category].points[colorPickerState[props.category].activePointIndex].alpha = Number(newcolor[3]);
};
const closeColor = () => {
  colorPickerState[props.category].isShowColordisc = false;
  colorPickerState[props.category].activePointIndex = -1;
};
const pointsStyle = computed(() => {
  const style = generateGradientStyle(colorPickerState[props.category].points!, 'linear', 90);
  return {background: style};
});
</script>

<style lang="less">
.configColor {
  width: 80%;
  height: 40px;
  border: 1px solid #ccc;
  border-radius: 20px;
}

.percentageBox {
  width: calc(100% - 24px);
  height: 20px;
}

.pickerClass {
  top: 140px !important;
  left: 50px !important;
  display: block !important;
}

.percentage {
  position: absolute;
  font-size: 20px;
}

.wh-full {
  width: calc(100% - 26px); // 减少一个点位的宽度
  height: 100%;
}

.relative {
  position: relative;
}

.picker-color-ui {
  width: 280px;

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
    top: 0;
    width: 24px;
    height: 24px;
    background: transparent;
    border: 1px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 4px 0 rgb(0 0 0 / 30%);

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

      &.active {
        opacity: 1;
      }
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
}
</style>
