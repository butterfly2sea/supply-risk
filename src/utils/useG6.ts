import G6 from '@antv/g6';
import {Graph, EdgeConfig} from '@antv/g6';
import {riksProductType, eventWarningType} from '@/types/index';
type treeDataType = {
  id: string;
  children?: treeDataType[];
} & riksProductType;
const lineColors = ['#A3B1BF', '#dfcd1b', '#ED0000'];
const nodeStrokeColors = ['#0C1D36', '#97932f', '#d65355'];
// 根据目标id获取元素
const getByItem = (data: treeDataType[], targetId: string): treeDataType | null => {
  for (const node of data) {
    if (node.id === targetId) {
      return node; // 如果当前节点的ID匹配目标ID，返回当前节点
    }

    if (node?.children?.length) {
      const result: treeDataType | null = getByItem(node.children, targetId);
      if (result) {
        return result; // 如果在子节点中找到匹配项，返回它
      }
    }
  }

  return null; // 如果没有找到匹配项，返回null
};
const tooltip = new G6.Tooltip({
  delay: 2000,
  getContent(e: any) {
    const nodeData = e.item.getModel();
    const outDiv = document.createElement('div');
    outDiv.className = 'g6-tooltip';
    outDiv.style.width = '30vw';
    outDiv.style.fontSize = '20px';
    outDiv.innerHTML = `
                          <table>
                            <tr>
                              <td>产品名称</td>
                              <td>${nodeData.product}</td>
                            </tr>
                            <tr>
                              <td>影响产能</td>
                              <td>${nodeData.capacity}</td>
                            </tr>
                            <tr>
                              <td>风险指数</td>
                              <td>
                                <span style="display: inline-block; padding: ${nodeData.indexBgColor ? '5px 8px' : '0px'}; background: ${nodeData.indexBgColor || 'unset'}; border-radius: 0.521vw">${nodeData.riskIndex}</span>
                              </td>
                            </tr>
                            <tr>
                              <td>供应商名称</td>
                              <td>${nodeData.supplier}</td>
                            </tr>
                            <tr>
                              <td>供应商国家（地区）</td>
                              <td>${nodeData.area}</td>
                            </tr>
                            <tr>
                              <td>供应商企业性质</td>
                              <td>${nodeData.supplierNature}</td>
                            </tr>
                          </table>`;

    return outDiv;
  },
  itemTypes: ['node'],
});

export const useG6 = (container: HTMLElement) => {
  const width: number = container.clientWidth;
  const height: number = container.clientHeight;
  let treeData: treeDataType;
  let warningData: eventWarningType[];
  //画布实例
  const graph: Graph = new G6.TreeGraph({
    container: 'container', //容器
    width: width, //显示树的内容区宽度
    height: height - 10, //显示树的内容区高度
    // pixelRatio: 2,
    fitView: true, //是否自适应且剧中
    plugins: [tooltip],
    // linkCenter: true, // 线从中间穿过
    //设置节点收到某些事件后的样式变化
    nodeStateStyles: {
      //   例:点击节点，节点背景颜色变为#057E98  注：须在下面调用
      click: {
        fill: '#057E98',
      },
    },
    defaultEdge: {
      style: {
        lineWidth: 3, // 设置线的粗细
      },
    },
    modes: {
      // 设置改default当点击节点有子节点可收缩
      default: [
        {
          type: 'collapse-expand',
          onChange: function onChange(item, collapsed) {
            const data = item!.getModel();
            data.collapsed = collapsed;
            return true;
          },
        },
        'drag-canvas',
        'zoom-canvas',
      ],
    },
    layout: {
      type: 'compactBox', // compactBox紧凑树
      direction: 'LR', // 佩列方向 TB竖向排列
      getId: function getId(d: any) {
        d.id = d.id.toString();
        d.indexBgColor = warningData.find(i => i.level === Number(d.levelRiskIndex))?.color || '';
        return d.id;
      },
      getHeight: function getHeight() {
        return 15;
      },
      getWidth() {
        return 130;
      },
      getVGap: function getVGap() {
        return 15;
      },
      getHGap: function getHGap() {
        return 30;
      },
    },
  });
  //定义连线
  graph.edge((edge: EdgeConfig) => {
    edge.type = 'cubic-horizontal'; // 线的形状
    const targetNode = getByItem([treeData], edge.target!);
    return {
      color: targetNode ? lineColors[targetNode.isCalculate] : '#A3B1BF', // 线的颜色
    };
  });
  //定义节点
  graph.node((node: any) => {
    return {
      size: [120, 35], // 节点的宽和高
      label: node.product, // 节点显示的内容
      anchorPoints: [
        [0, 0.5], // 左侧中间
        [1, 0.5], // 右侧中间
      ],
      type: 'rect', // 设置节点的形状 circle：圆，rect：矩形，ellipse：椭圆；polygon：多边形；fan：扇形；image：图片；marker：标记；path：路径；text：文本；
      // 设置图形样式
      style: {
        lineWidth: 0, // 内边距
        radius: 10,
        fill: node.indexBgColor || nodeStrokeColors[node.isCalculate], // 背景色
      },
      // 节点内的配置
      labelCfg: {
        style: {
          fill: '#fff',
          fontSize: 20, // 字体大小
        },
      },
    };
  });

  // 渲染树数据
  const renderTree = (data: treeDataType, warningColorData: eventWarningType[]) => {
    treeData = data;
    warningData = warningColorData;
    graph.data(treeData);
    graph.render();
    graph.fitView();
  };
  // 清空画布
  const clear = () => {
    graph.clear();
  };
  return {graph, renderTree, clear};
};
