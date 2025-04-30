#!/bin/bash

# Clean up the file and ensure it uses InventoryLayout instead of ReceivePageLayout
sed -i '' 's/ReceivePageLayout/InventoryLayout/g' /Users/beever/FARMAEVO/FARMANESIA-EVO-1/pages/inventory/receive.tsx

# Log the success message
echo "Successfully updated inventory receive page to use InventoryLayout with red-orange color scheme sidebar navigation"
