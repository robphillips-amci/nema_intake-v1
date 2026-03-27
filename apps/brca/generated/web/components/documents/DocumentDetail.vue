<!-- Generated: components/documents/DocumentDetail.vue -->
<template>
  <div v-if="document" class="entity-detail">
    <div class="detail-header">
      <div>
        <Button
          icon="pi pi-arrow-left"
          text
          @click="router.back()"
        />
        <h2>{{ document.description }}</h2>
      </div>
      <div class="header-actions">
        <Button
          label="Edit"
          icon="pi pi-pencil"
          @click="router.push(`/documents/${document.id}/edit`)"
        />
        <Button
          label="Delete"
          icon="pi pi-trash"
          severity="danger"
          @click="handleDelete"
          :loading="loading"
        />
      </div>
    </div>

    <div class="detail-grid">
      <Card class="detail-card">
        <template #title>Details</template>
        <template #content>
          <div class="detail-fields">
            <div class="detail-field">
              <label>Document Number</label>
              <span>{{ document.document_number }}</span>
            </div>

            <div class="detail-field">
              <label>Document Type</label>
              <Tag :value="document.document_type" />
            </div>

            <div class="detail-field">
              <label>Document Category</label>
              <Tag :value="document.document_category" />
            </div>

            <div class="detail-field">
              <label>File Name</label>
              <span>{{ document.file_name }}</span>
            </div>

            <div class="detail-field">
              <label>File Path</label>
              <span>{{ document.file_path }}</span>
            </div>

            <div class="detail-field">
              <label>File Size Bytes</label>
              <span>{{ document.file_size_bytes }}</span>
            </div>

            <div class="detail-field">
              <label>Mime Type</label>
              <span>{{ document.mime_type }}</span>
            </div>

            <div class="detail-field">
              <label>Uploaded By</label>
              <span>{{ document.uploaded_by }}</span>
            </div>

            <div class="detail-field">
              <label>Upload Date</label>
              <span>{{ new Date(document.upload_date).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Upload Method</label>
              <Tag :value="document.upload_method" />
            </div>

            <div class="detail-field">
              <label>Document Date</label>
              <span>{{ new Date(document.document_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Expiration Date</label>
              <span>{{ new Date(document.expiration_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Expired</label>
              <Tag :value="document.expired ? 'Yes' : 'No'" :severity="document.expired ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Days Until Expiration</label>
              <span>{{ document.days_until_expiration }}</span>
            </div>

            <div class="detail-field">
              <label>Verified By</label>
              <span>{{ document.verified_by }}</span>
            </div>

            <div class="detail-field">
              <label>Verified Date</label>
              <span>{{ new Date(document.verified_date).toLocaleDateString() }}</span>
            </div>

            <div class="detail-field">
              <label>Requires Signature</label>
              <Tag :value="document.requires_signature ? 'Yes' : 'No'" :severity="document.requires_signature ? 'success' : 'secondary'" />
            </div>

            <div class="detail-field">
              <label>Signature Status</label>
              <Tag :value="document.signature_status" />
            </div>

            <div class="detail-field">
              <label>Signed By</label>
              <span>{{ document.signed_by }}</span>
            </div>

            <div class="detail-field">
              <label>Signature Date</label>
              <span>{{ new Date(document.signature_date).toLocaleString() }}</span>
            </div>

            <div class="detail-field">
              <label>Signature Ip Address</label>
              <span>{{ document.signature_ip_address }}</span>
            </div>

            <div class="detail-field">
              <label>Signature Method</label>
              <Tag :value="document.signature_method" />
            </div>

            <div class="detail-field">
              <label>Signature Envelope Id</label>
              <span>{{ document.signature_envelope_id }}</span>
            </div>

            <div class="detail-field">
              <label>Document Version</label>
              <span>{{ document.document_version }}</span>
            </div>

            <div class="detail-field">
              <label>Replaces Document Id</label>
              <span>{{ document.replaces_document_id }}</span>
            </div>

            <div class="detail-field">
              <label>Tags</label>
              <span>{{ document.tags }}</span>
            </div>

            <div class="detail-field">
              <label>Confidential</label>
              <Tag :value="document.confidential ? 'Yes' : 'No'" :severity="document.confidential ? 'success' : 'secondary'" />
            </div>
          </div>
        </template>
      </Card>






    </div>
  </div>

  <div v-else-if="loading" class="loading">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
  </div>

  <div v-else class="not-found">
    <h2>Not Found</h2>
    <p>The requested document could not be found.</p>
    <Button label="Go Back" @click="router.back()" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDocuments } from '../../composables/useDocuments';
import type { Document } from '../../types/api-types';
import Card from 'primevue/card';
import Button from 'primevue/button';
import Tag from 'primevue/tag';

const router = useRouter();
const route = useRoute();
const { fetchOne, remove, loading } = useDocuments();

const document = ref<Document | null>(null);


const loadData = async () => {
  const id = route.params.id as string;
  document.value = await fetchOne(id);
};

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this document?')) return;

  await remove(document.value!.id);
  router.push('/documents');
};



onMounted(() => {
  loadData();
});
</script>

<style scoped>
.entity-detail {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.detail-header h2 {
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

.detail-fields {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-field label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-color-secondary);
}

.detail-field span {
  color: var(--text-color);
}

.assignment-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 1rem;
}
</style>
