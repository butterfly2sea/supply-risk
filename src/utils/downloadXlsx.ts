export const downloadXlsx = (res: {data: Uint8Array; name: string}) => {
  const blob = new Blob([res.data], {type: 'application/octet-stream'});
  // eslint-disable-next-line node/no-unsupported-features/node-builtins
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = res.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // eslint-disable-next-line node/no-unsupported-features/node-builtins
  URL.revokeObjectURL(url);
};
