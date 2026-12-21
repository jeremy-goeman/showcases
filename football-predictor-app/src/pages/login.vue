<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container>
      <q-page class="flex flex-center q-pa-md">
        <q-card flat bordered class="login-card">
          <q-card-section>
            <div class="text-h5 app-title">Football Predictor</div>
            <div class="text-caption text-grey-7 q-mt-xs">
              Saisis le jeton d'accès à l'API (API_ACCESS_TOKEN du serveur). Il reste enregistré
              sur cet appareil.
            </div>
          </q-card-section>
          <q-card-section>
            <q-form @submit.prevent="onSubmit">
              <q-input
                v-model="token"
                :type="showToken ? 'text' : 'password'"
                outlined
                autofocus
                label="Jeton d'accès"
                autocomplete="off"
                :error="errorMessage !== null"
                :error-message="errorMessage ?? undefined"
                input-class="font-mono"
              >
                <template #append>
                  <q-icon
                    :name="showToken ? 'visibility_off' : 'visibility'"
                    class="cursor-pointer"
                    @click="showToken = !showToken"
                  />
                </template>
              </q-input>
              <q-btn
                type="submit"
                color="primary"
                label="Se connecter"
                class="full-width q-mt-sm"
                :loading="checking"
                :disable="!token.trim()"
              />
            </q-form>
          </q-card-section>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import { api } from '@/boot/axios';
import { clearAccessToken, setAccessToken } from '@/services/accessToken';

const route = useRoute();
const router = useRouter();

const token = ref('');
const showToken = ref(false);
const checking = ref(false);
const errorMessage = ref<string | null>(null);

// Ne revenir qu'à une page interne de l'app (jamais une URL externe passée
// dans ?redirect=).
function redirectTarget(): string {
  const redirect = route.query.redirect;
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/matches';
}

async function onSubmit(): Promise<void> {
  checking.value = true;
  errorMessage.value = null;
  setAccessToken(token.value.trim());
  try {
    // Appel léger qui exige le jeton : valide le jeton avant d'entrer dans l'app.
    await api.get('/teams');
    await router.replace(redirectTarget());
  } catch (e) {
    clearAccessToken();
    errorMessage.value =
      axios.isAxiosError(e) && e.response?.status === 401
        ? 'Jeton invalide.'
        : "Impossible de joindre l'API.";
  } finally {
    checking.value = false;
  }
}
</script>

<style scoped>
.login-card {
  width: 100%;
  max-width: 420px;
}

.app-title {
  font-family: 'Fraunces', serif;
  font-weight: 600;
  letter-spacing: -0.01em;
}
</style>
