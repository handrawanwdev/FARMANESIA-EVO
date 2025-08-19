  // Fetch receipt data
  useEffect(() => {
    const fetchReceipt = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await fetch(`/api/purchasing/receipts/bridge?id=${id}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch receipt data');
        }
        
        // Check if data is from mock
        setIsFromMock(data.isFromMock || false);
        
        // Add mock attachments if needed for development testing
        let receiptData = data.receipt;
        
        // If no attachments or running in development/localhost, add mock attachments
        if (
          (!receiptData.attachments || receiptData.attachments.length === 0) && 
          (process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost')
        ) {
          const mockAttachments = [
            {
              id: 'mock-attachment-1',
              name: 'Invoice-123.pdf',
              url: '/sample-document.pdf',
              type: 'application/pdf',
              size: 1024 * 1024,
              uploadDate: new Date().toISOString()
            },
            {
              id: 'mock-attachment-2',
              name: 'Delivery-Note.jpg',
              url: '/images/defaults/delivery-note.jpg',
              type: 'image/jpeg',
              size: 512 * 1024,
              uploadDate: new Date().toISOString()
            }
          ];
          
          receiptData = {
            ...receiptData,
            attachments: mockAttachments,
            isUsingMockAttachments: true
          };
        }
        
        setReceipt(receiptData);
        setError(null);
      } catch (err) {
        console.error('Error fetching receipt:', err);
        setError('Failed to load receipt data. Using mock data instead.');
        
        // Fallback to mock data
        const dummyGenerator = new DummyDataGenerator();
        const mockReceipt = dummyGenerator.generateReceipt(id as string);
        setReceipt(mockReceipt);
        setIsFromMock(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReceipt();
  }, [id]);

  // Handle opening attachment preview
  const handleOpenAttachment = (attachment: Attachment) => {
    setSelectedAttachment(attachment);
    setOpenAttachments(true);
  };

  // Handle downloading attachment
  const handleDownloadAttachment = async (attachment: Attachment) => {
    try {
      setDownloadingAttachment(attachment.id || '');
      
      // Build download URL - if mock attachment, add mock parameter
      let downloadUrl = `/api/purchasing/receipts/attachments?attachmentId=${attachment.id}`;
      
      if (isFromMock || receipt?.isUsingMockAttachments) {
        downloadUrl += '&mock=true';
      }
      
      // Create a hidden anchor and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading attachment:', err);
      alert('Failed to download attachment');
    } finally {
      setDownloadingAttachment(null);
    }
  };

  // Handle downloading delivery note
  const downloadDeliveryNote = () => {
    if (receipt) {
      generateDeliveryNoteFromReceipt(receipt);
    }
  };

  // Handle downloading receipt acknowledgement
  const downloadReceiptAcknowledgement = () => {
    if (receipt) {
      generateReceiptAcknowledgement(receipt);
    }
  };
