-- Banco do ERP de pastejo rotacionado (trabalho DW3)
CREATE TABLE IF NOT EXISTS usuarios (
  usuarioid BIGSERIAL PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  removido BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pasto (
  pastoid BIGSERIAL PRIMARY KEY,
  descricao VARCHAR(120) NOT NULL,
  areatotal NUMERIC(12,2) NOT NULL CHECK (areatotal > 0),
  removido BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS piquete (
  piqueteid BIGSERIAL PRIMARY KEY,
  descricao VARCHAR(120) NOT NULL,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  pastoidfk BIGINT NOT NULL REFERENCES pasto(pastoid),
  removido BOOLEAN NOT NULL DEFAULT FALSE,
  CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE IF NOT EXISTS animal (
  animalid BIGSERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  datanasc DATE NOT NULL,
  removido BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS alocado (
  alocadoid BIGSERIAL PRIMARY KEY,
  animalidifk BIGINT NOT NULL REFERENCES animal(animalid),
  piqueteidfk BIGINT NOT NULL REFERENCES piquete(piqueteid),
  datainicio DATE NOT NULL,
  datafinal DATE,
  removido BOOLEAN NOT NULL DEFAULT FALSE,
  CHECK (datafinal IS NULL OR datafinal >= datainicio)
);

CREATE INDEX IF NOT EXISTS idx_piquete_pasto_ativo ON piquete(pastoidfk) WHERE removido = FALSE;
CREATE INDEX IF NOT EXISTS idx_alocado_animal_ativo ON alocado(animalidifk) WHERE removido = FALSE;
CREATE INDEX IF NOT EXISTS idx_alocado_piquete_ativo ON alocado(piqueteidfk) WHERE removido = FALSE;
