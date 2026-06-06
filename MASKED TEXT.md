---
cssClass: datacore-no-padding datacore-no-border datacore-hide-header
---

```datacorejsx
const activeFile = dc.resolvePath("MASKED TEXT/src/index.jsx");
const folderPath = activeFile.substring(0, activeFile.lastIndexOf('/src/index.jsx'));

const { View } = await dc.require(folderPath + "/src/index.jsx");
return await View({ folderPath, dc });
```
