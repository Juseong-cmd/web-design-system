# Web Design System

웹서비스 전반에 적용할 수 있는 디자인 토큰과 React 컴포넌트입니다. 기본 색상, 폼, 화면 상태, 탐색과 레이아웃의 공통 규칙을 제공합니다.

[라이브 컴포넌트 카탈로그](https://juseong-cmd.github.io/web-design-system/) · [버전별 패키지](https://github.com/Juseong-cmd/web-design-system/releases)

## Usage

React 18.3 이상 또는 React 19 프로젝트에서 버전을 고정해 설치합니다.

```sh
pnpm add https://github.com/Juseong-cmd/web-design-system/releases/download/v0.1.0/juseong-cmd-web-design-system-0.1.0.tgz
```

사내망에서 외부 GitHub 접속이 제한되면 승인된 경로로 내려받은 파일을 프로젝트로 가져와 `pnpm add ./juseong-cmd-web-design-system-0.1.0.tgz`를 실행합니다.

```tsx
import '@juseong-cmd/web-design-system/styles.css';
import { Button, Field, Stack, TextInput } from '@juseong-cmd/web-design-system';

export function ExampleForm() {
  return (
    <form>
      <Stack gap={4}>
        <Field label="프로젝트 이름" hint="팀에 표시되는 이름입니다." required>
          <TextInput name="projectName" />
        </Field>
        <Button type="submit">저장</Button>
      </Stack>
    </form>
  );
}
```

React를 사용하지 않는 프로젝트에서는 `@juseong-cmd/web-design-system/tokens.css`만 가져오거나, 패키지의 `src/tokens.css`를 정적 자산으로 배포합니다. `styles.css`는 토큰 CSS도 불러옵니다. 전역 리셋이나 외부 폰트 다운로드 없이 `--wds-`와 `wds-` 접두어로 범위를 구분합니다.

## Tokens and theming

| 범위 | 예 |
| --- | --- |
| 바탕·표면·텍스트 | `--wds-canvas`, `--wds-surface`, `--wds-text-secondary` |
| 상호작용·상태 | `--wds-accent-bg`, `--wds-on-accent`, `--wds-focus`, `--wds-danger-text`, `--wds-success-bg` |
| 타이포그래피·레이아웃 | `--wds-text-md`, `--wds-line-body`, `--wds-space-4`, `--wds-content-width` |
| 컨트롤·모션 | `--wds-hit-lg`, `--wds-radius-md`, `--wds-duration-fast` |

밝은 테마가 기본이며 루트나 특정 영역에 `data-wds-theme="dark"`를 지정해 어두운 테마를 적용합니다. 브랜드를 바꿀 때는 해당 영역에서 의미 토큰 쌍을 재정의합니다. 예를 들어 `--wds-accent-bg`와 `--wds-on-accent`의 조합을 함께 확인합니다.

페이지 너비와 공통 패널 여백은 `Container`, `Card`를 사용합니다. 수직·수평 배치는 `Stack`, `Inline`, 반응형 목록은 `Grid`로 구성합니다. 그리드 최소 카드 폭은 `--wds-grid-min`으로 영역별로 조정할 수 있습니다.

## Component reference

| 범위 | 컴포넌트와 동작 |
| --- | --- |
| 실행 | `Button`의 primary·secondary·quiet·danger, 3가지 크기, 로딩·비활성. `IconButton`은 의미를 설명하는 `label` 필수 |
| 입력 | `Field`가 라벨·도움말·오류를 `TextInput`, `TextArea`, `Select`와 연결. 컨트롤마다 하나의 `Field`를 쓰고 ID 지정은 `Field`에서 처리. `Checkbox`, `Radio`, `Switch`는 네이티브 입력 기반 |
| 상태 | `Badge`, `InlineNotice`, `StatusPanel`, `Skeleton`, `Progress`. 급한 오류 알림에만 `announce="assertive"` 사용. 진행 상황은 제목이나 텍스트로도 표현 |
| 모달·탐색 | `Dialog`는 `open`과 `onDismiss`로 제어하며 Esc, 네이티브 포커스 제한과 복귀를 사용. `Tabs`는 선택 값과 변경 콜백을 받아 방향키·Home·End를 지원. `Disclosure`는 네이티브 접기 |
| 데이터·레이아웃 | `DataTable`은 캡션이 있는 네이티브 테이블과 가로 스크롤, `Card`, `Container`, `Stack`, `Inline`, `Grid`는 콘텐츠 배치 |

모달 본문에 폼을 넣을 때는 제출 후 상태에서 모달 닫힘을 결정합니다. 탭 ID는 탭 그룹 내부에서 고유하고 공백 없이 유지합니다. 표에는 실제 헤더 셀과 `scope`를 지정합니다. 색상 상태는 배지 문구, 아이콘, 설명을 함께 사용합니다.

## Develop and release

Node.js 22 이상과 pnpm 11을 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm exec playwright install chromium
pnpm test:browser
pnpm pack --pack-destination docs/download
```

`src/tokens.css`는 스타일 값의 출처입니다. `src/styles.css`에는 컴포넌트에 공통으로 적용되는 외형과 상태를 둡니다. `demo/`는 실제 공용 컴포넌트를 사용하는 예제이며 `docs/`로 정적 빌드됩니다. 새 컴포넌트에는 라벨, 키보드 동작, 비활성 상태, 터치·좁은 화면에서의 표시를 정의합니다.

호환성을 깨는 변경은 메이저 버전, 호환되는 새 기능은 마이너 버전, 수정은 패치 버전으로 배포합니다. 태그와 GitHub Release에 동일 버전의 `.tgz`를 첨부합니다. 소비 앱은 버전을 지정해 업데이트하고, 배포 전에 주요 화면을 검증합니다.

업무별 달력, 예약 등록, 저장 충돌 해결처럼 서비스 정책이 필요한 화면은 각 앱에서 이 패키지의 입력·모달·상태 컴포넌트를 조합합니다. 같은 구조가 여러 서비스에서 반복되면 카탈로그에 공통 패턴을 추가합니다.
