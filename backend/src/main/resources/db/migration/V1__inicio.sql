create table usuario(id bigint generated always as identity primary key, rol varchar(20) not null,
 nombres varchar(80) not null, apellidos varchar(80) not null, dni varchar(8) not null unique,
 fecha_nacimiento date, sexo varchar(1), password_hash varchar(100) not null, debe_cambiar boolean not null default true);
create table salon(id bigint generated always as identity primary key, numero int not null unique, capacidad int);
create table asignacion(id bigint generated always as identity primary key,
 usuario_id bigint not null references usuario on delete cascade,
 salon_id bigint not null references salon on delete cascade, tipo varchar(10) not null, unique(usuario_id,salon_id));
create unique index un_salon_por_catecumeno on asignacion(usuario_id) where tipo='INSCRITO';
create unique index un_principal_por_salon on asignacion(salon_id) where tipo='PRINCIPAL';
create table evento(id bigint generated always as identity primary key, nombre varchar(120) not null,
 fecha date not null, hora_inicio time not null, hora_fin time not null, qr_token varchar(36) not null unique);
create table asistencia(id bigint generated always as identity primary key,
 evento_id bigint not null references evento on delete cascade,
 usuario_id bigint not null references usuario on delete cascade,
 estado varchar(10) not null, registrado_en timestamptz not null, unique(evento_id,usuario_id));
insert into salon(numero) select generate_series(1,7);
