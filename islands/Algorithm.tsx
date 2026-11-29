import type { JSX } from "preact";
import { useState } from "preact/hooks";
import type {
  AlgorithmComponentProps,
  AlgorithmName,
} from "../types/AlgorithmComponentProps.ts";
import AlgorithmOutput from "../ui/components/AlgorithmOutput.tsx";
import AlgortihmConfig from "../ui/components/AlgortihmConfig.tsx";
import { Label } from "../ui/components/general/Label.tsx";
import { createDefaultConfigState } from "../ui/defaults.ts";

export default function Algorithm(props: AlgorithmComponentProps): JSX.Element {
  const initialAlgorithm: AlgorithmName = props.algorithm ?? "HMAC";
  const [configState, setConfigState] = useState(() =>
    createDefaultConfigState(initialAlgorithm)
  );

  const onChange = (event: JSX.TargetedEvent<HTMLSelectElement>) => {
    const newAlgorithm = event.currentTarget.value as AlgorithmName;
    setConfigState(createDefaultConfigState(newAlgorithm));
  };

  return (
    <div class="space-y-4">
      <div>
        <Label for="algorithm">Algorithm</Label>
        <select
          id="algorithm"
          class="bg-white border border-gray-400 text-gray-900 text-base rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 block w-full p-2.5"
          name="algorithm"
          value={configState.config.name}
          onChange={onChange}
        >
          <option value="HMAC">HMAC</option>
          <option value="ECDSA">ECDSA</option>
          <option value="ECDH">ECDH</option>
          <option value="AES-CBC">AES-CBC</option>
          <option value="AES-CTR">AES-CTR</option>
          <option value="AES-GCM">AES-GCM</option>
          <option value="AES-KW">AES-KW</option>
          <option value="RSA-OAEP">RSA-OAEP</option>
          <option value="RSA-PSS">RSA-PSS</option>
          <option value="RSASSA-PKCS1-v1_5">RSASSA-PKCS1-v1_5</option>
        </select>
      </div>
      <AlgortihmConfig
        configState={configState}
        setConfigState={setConfigState}
      />
      <AlgorithmOutput
        configState={configState}
        setConfigState={setConfigState}
      />
    </div>
  );
}
