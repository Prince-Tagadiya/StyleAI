
const FOLDER_NAME = "StyleAI Wardrobe";

export const googleDriveService = {
  getAccessToken: () => {
    return localStorage.getItem('google_drive_token');
  },

  async getOrCreateFolder() {
    const token = this.getAccessToken();
    if (!token) throw new Error("No Google Drive access token found");

    const query = encodeURIComponent(`name = '${FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
    
    const response = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();

    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }

    // Create folder if not exists
    const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: FOLDER_NAME,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    });
    const folder = await createResponse.json();
    return folder.id;
  },

  async uploadImage(base64Data: string, fileName: string) {
    const token = this.getAccessToken();
    const folderId = await this.getOrCreateFolder();
    
    // Remove metadata prefix from base64
    const base64Content = base64Data.split(',')[1];
    const byteCharacters = atob(base64Content);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const blob = new Blob([new Uint8Array(byteNumbers)], { type: 'image/png' });

    const metadata = {
      name: `${fileName}.png`,
      parents: [folderId],
    };

    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    formData.append('file', blob);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,thumbnailLink,webContentLink', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const file = await response.json();
    
    if (file.error) {
      console.error("Drive upload error detail:", file.error);
      throw new Error(file.error.message);
    }

    // Using the thumbnail link at a larger size is the most reliable way 
    // to display private Drive images in an <img> tag without complex proxies.
    if (file.thumbnailLink) {
      return file.thumbnailLink.replace(/=s\d+$/, '=s1000');
    }
    
    // Fallback to the direct preview link
    return `https://drive.google.com/thumbnail?id=${file.id}&sz=w1000`;
  }
};
